import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

const login = 'sujaldeshmukh1012'
const day = 86_400_000
const date = ms => new Date(ms).toISOString().slice(0, 10)
const today = Date.parse(date(Date.now()))

async function github(path, query) {
  const response = await fetch('https://api.github.com' + path, {
    headers: { Authorization: 'Bearer ' + process.env.METRICS_TOKEN, 'Content-Type': 'application/json' },
    method: query ? 'POST' : 'GET',
    body: query && JSON.stringify({ query }),
    redirect: 'error',
    signal: AbortSignal.timeout(30_000)
  })
  assert(response.ok, 'GitHub request failed with HTTP ' + response.status)
  return response
}

async function checkToken() {
  assert(process.env.METRICS_TOKEN?.startsWith('ghp_'), 'Set METRICS_TOKEN to a classic PAT with no scopes.')
  const response = await github('/user')
  assert(response.headers.get('x-oauth-scopes') === '', 'Use a classic PAT with every scope unchecked.')
  assert((await response.json()).login === login, 'METRICS_TOKEN must belong to the profile owner.')
}

// v3.34 ends each historical query one day before its upper bound (December 31).
// Ask GitHub for missing boundary days only. Never assume a missing day was idle.
async function calendars(years) {
  const cells = new Map()
  for (const { weeks } of years) {
    for (const { contributionDays } of weeks) {
      for (const cell of contributionDays) cells.set(cell.date, cell.contributionCount)
    }
  }
  const year = new Date(today).getUTCFullYear()
  const start = Date.UTC(year - 2, 0, 1)
  const days = Array.from({ length: (today - start) / day }, (_, i) => date(start + i * day))
  const gaps = days.filter(d => !cells.has(d))
  if (gaps.length) {
    assert(gaps.length <= 6, 'Incomplete Metrics calendar')
    const fields = gaps.map((d, i) => `d${i}: contributionsCollection(
      from: "${d}T00:00:00Z", to: "${d}T23:59:59Z"
    ) { contributionCalendar { totalContributions } }`)
    const response = await github('/graphql', `{ user(login: "${login}") { ${fields.join('\n')} } }`)
    const { data, errors } = await response.json()
    assert(!errors, 'GitHub could not complete the calendar')
    gaps.forEach((d, i) => cells.set(d, data.user['d' + i].contributionCalendar.totalContributions))
  }
  return Object.fromEntries(days.map(d => [d, cells.get(d)]))
}

// v3.34's habits and activity plugins expect the removed PushEvent.payload.commits.
// Count public pushes directly, without reading patches, branch names or messages.
async function activity(repos) {
  const events = new Map()
  for (let page = 1; page <= 3; page++) {
    const response = await github(`/users/${login}/events/public?per_page=100&page=${page}`)
    const rows = await response.json()
    for (const event of rows) {
      if (event.public && event.type === 'PushEvent' && event.actor.login === login &&
          event.repo.name !== login + '/' + login && Date.parse(event.created_at) >= Date.now() - 30 * day) {
        events.set(event.id, { time: event.created_at, repo: event.repo.name })
      }
    }
    if (!response.headers.get('link')?.includes('rel="next"')) break
  }
  const local = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', weekday: 'short', hour: '2-digit', hourCycle: 'h23', month: 'short', day: 'numeric'
  })
  const hours = Array(24).fill(0)
  const weekdays = Array(7).fill(0)
  const recent = new Set()
  let latest = ''
  for (const event of [...events.values()].sort((a, b) => b.time.localeCompare(a.time))) {
    const parts = Object.fromEntries(local.formatToParts(new Date(event.time)).map(p => [p.type, p.value]))
    hours[Number(parts.hour)]++
    weekdays[['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday)]++
    latest ||= parts.month + ' ' + parts.day
    const repo = repos.find(r => r.owner.login + '/' + r.name === event.repo)
    const primary = repo?.languages.edges.slice().sort((a, b) => b.size - a.size)[0]
    if (primary) recent.add(primary.node.name)
  }
  return { hours, weekdays, latest, recent: [...recent].slice(0, 3) }
}

async function collect() {
  const { user, plugins, computed } = JSON.parse(readFileSync('/metrics_renders/engineering.json', 'utf8'))
  assert(user.login === login)
  for (const name of ['calendar', 'isocalendar', 'languages', 'lines', 'notable', 'repositories']) {
    assert(plugins[name] && !plugins[name].error, 'Missing or failed Metrics plugin: ' + name)
  }
  const { calendar, isocalendar, languages, lines, notable, repositories, rss } = plugins
  assert(isocalendar.duration === 'full-year' && calendar.years.length === 3)
  assert(lines.repos.length > 0 && lines.weeks.length > 0, 'No contributor statistics available yet')
  const totals = user.contributionsCollection
  const owned = user.repositories.nodes
  const external = notable.contributions.map(c => c.handle)
  // Only show the name of the explicitly selected, public MIT-licensed team project.
  const rover = 'UB-Lunabotics/ros2_ws'
  const articles = (rss?.feed ?? []).filter(item =>
    item.date >= '2026-12-28' && item.link?.startsWith('https://medium.com/@' + login + '/')
  ).map(item => ({ title: item.title, url: item.link.split('?')[0] }))
  if (!articles.length) console.warn('::warning::Medium unavailable or empty. Keeping existing publications.')
  return {
    days: await calendars(calendar.years),
    peak: isocalendar.max,
    counts: [totals.totalCommitContributions, totals.totalPullRequestContributions,
      totals.totalIssueContributions, totals.totalPullRequestReviewContributions],
    lines: [lines.added, lines.deleted],
    languages: languages.stats,
    activity: await activity(owned),
    repos: [owned.length, computed.repositories.stargazers, computed.repositories.forks],
    featured: repositories.list.map(r => [r.nameWithOwner, r.primaryLanguage?.name]),
    external: external.length,
    openSource: external.includes(rover) && user.repositoriesContributedTo.nodes.some(r =>
      r.owner.login + '/' + r.name === rover && r.licenseInfo?.spdxId === 'MIT'),
    articles
  }
}

if (process.argv[2] === '--check') await checkToken()
else writeFileSync(process.argv[2], JSON.stringify(await collect()))
