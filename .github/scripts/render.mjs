import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const data = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const { days, counts, lines, languages, activity, repos, featured, external, openSource, peak } = data
const { hours, weekdays, recent, latest } = activity
const sum = values => values.reduce((a, b) => a + b, 0)
const dates = Object.keys(days).sort()
const past = dates.slice(-365)
const year = Number(dates[0].slice(0, 4))
const names = ['Relay', 'lunabotics_ros2', 'GuardianHat']
const lang = name => typeof name === 'string' && /^[\w +.#()/-]{1,50}$/.test(name)
assert.equal(dates.length, (Date.parse(dates.at(-1)) - Date.UTC(year, 0)) / 86400000 + 1)
assert(dates.length >= 730 && dates.every((d, i) => Date.parse(d) === Date.UTC(year, 0, i + 1)))
assert(counts.length === 4 && repos.length === 3 && hours.length === 24 && weekdays.length === 7)
assert(sum(weekdays) === sum(hours) && /^(?:[A-Z][a-z]{2} \d{1,2})?$/.test(latest))
assert(featured.length === 3 && featured.every(([repo, language], i) =>
  repo === 'sujaldeshmukh1012/' + names[i] && lang(language)))
assert(Object.keys(languages).every(lang) && recent.every(lang))
for (const n of [...Object.values(days), ...counts, ...lines, ...repos, ...hours, ...weekdays,
  ...Object.values(languages), external, peak]) assert(Number.isSafeInteger(n) && n >= 0)
assert(sum(Object.values(languages)) > 0 && (lines.length === 2 || lines.length === 0))

const fmt = n => n.toLocaleString('en-US')
const short = (s, size) => s.length > size ? s.slice(0, size - 1) + '…' : s
const xml = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const text = (x, y, s, cls = '', anchor = 'start') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${xml(s)}</text>`
const rect = (x, y, w, h, cls = 'track') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" class="${cls}"/>`
const rule = y => rect(18, y, 348, 1, 'rule')
const panels = {}
function panel(file, title, label, body) {
  panels[file] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 392 240" width="392" height="240" role="img">
<title>${xml(title)} · ${xml(label)}</title>
<style>
svg{--bg:#fff;--fg:#1f2933;--muted:#536576;--line:#d4dce3;--track:#e9eef2;--blue:#1469af;--green:#11734c;--g1:#a4e4bf;--g2:#55c687;--g3:#25a464;--g4:#087743}
@media(prefers-color-scheme:dark){svg{--bg:#0d1117;--fg:#e6edf3;--muted:#9daebf;--line:#303c47;--track:#202b35;--blue:#6cb6ff;--green:#52d493;--g1:#144831;--g2:#197747;--g3:#26a65e;--g4:#60db93}}
text{font:13px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--fg)}
.head{font-size:16px;font-weight:600}.num,.big,.tag,.mono{font-family:ui-monospace,Consolas,monospace}
.num,.big{font-size:19px;font-weight:600}.big{font-size:30px}.tag,.small{font-size:11.5px}
.tag,.small,.muted{fill:var(--muted)}.tag{letter-spacing:.5px}.blue{fill:var(--blue)}.green{fill:var(--green)}
.frame{fill:var(--bg);stroke:var(--line)}.rule{fill:var(--line)}.track,.g0{fill:var(--track)}
.g1{fill:var(--g1)}.g2{fill:var(--g2)}.g3{fill:var(--g3)}.g4{fill:var(--g4)}
</style>
<rect x=".5" y=".5" width="383" height="239" rx="9" class="frame"/>
${rect(18, 17, 3, 16, 'green')}${text(30, 30, title, 'head')}${text(366, 29, label, 'tag', 'end')}
${rule(46)}
${body.join('\n')}
</svg>\n`
}

const totals = past.map(d => days[d])
const overview = [
  text(18, 86, fmt(sum(totals)), 'big green'), text(18, 105, 'Contributions', 'muted'),
  text(223, 86, totals.filter(Boolean).length, 'big'), text(223, 105, 'Active days', 'muted'),
  rule(119), text(18, 139, 'ALL TIME', 'tag')
]
const labels = ['Commits', 'Pull requests', 'Issues', lines.length ? 'Reviews' : 'PRs reviewed']
counts.forEach((n, i) => {
  const x = [18, 105, 211, 283][i]
  overview.push(text(x, 165, fmt(n), 'num'), text(x, 184, labels[i], 'small'))
})
overview.push(rule(197))
if (lines.length) {
  overview.push(text(18, 222, 'Repository lines', 'muted'), text(246, 222, '+' + fmt(lines[0]), 'mono green', 'end'),
    text(366, 222, '−' + fmt(lines[1]), 'mono blue', 'end'))
} else {
  overview.push(text(18, 222, 'Public GitHub snapshot', 'muted'), text(366, 222, dates.at(-1), 'mono', 'end'))
}
panel('overview', 'Contributions', 'PAST 365 DAYS', overview)

// Reproject Metrics calendar counts, scaling the columns to the isocalendar peak.
// Draw the farthest weeks first so a taller column occludes the cells behind it.
const level = n => n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4
const iso = []
const offset = new Date(past[0]).getUTCDay()
const scale = Math.max(1, peak, ...totals)
// A fixed Sunday-aligned grid keeps idle days from causing daily Git churn.
for (let i = 53 * 7 - 1; i >= 0; i--) {
  const week = Math.floor(i / 7)
  const weekday = i % 7
  const x = 24 + 5.75 * (week + weekday)
  const y = 192 - 2 * (week - weekday)
  const n = totals[i - offset]
  if (!n) {
    iso.push(`<path class="track" d="M${x} ${y}l5.5 1.9-5.5 1.9-5.5-1.9z"/>`)
    continue
  }
  const h = Math.round(34 * Math.sqrt(n / scale))
  const top = `M${x} ${y - h}l5.5 1.9-5.5 1.9-5.5-1.9z`
  const sides = `M${x - 5.5} ${y + 1.9 - h}l5.5 1.9 5.5-1.9v${h}l-5.5 1.9-5.5-1.9z`
  iso.push(`<path class="g${level(n)}" d="${top}${sides}"/><path opacity=".2" d="${sides}"/>`)
}
iso.push(text(18, 70, 'Daily peak', 'muted'), text(18, 94, Math.max(...totals), 'num green'),
  text(18, 226, 'One year ago', 'small'), text(366, 226, 'Yesterday', 'small', 'end'))
panel('isometric', 'Daily contributions', 'FULL YEAR', iso)

const ranked = Object.entries(languages).sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
const total = sum(Object.values(languages))
const top = ranked.slice(0, 5)
if (ranked.length > 5) top.push(['Other', sum(ranked.slice(5).map(([, bytes]) => bytes))])
const distribution = []
top.forEach(([name, bytes], i) => {
  const y = 69 + 22 * i
  distribution.push(text(18, y, short(name, 16)), rect(136, y - 9, 165, 8),
    rect(136, y - 9, Math.max(1, Math.round(165 * bytes / total)), 8, i ? 'blue' : 'green'),
    text(366, y, (100 * bytes / total).toFixed(1) + '%', 'mono', 'end'))
})
distribution.push(rule(194), text(18, 212, 'Primary languages of recently pushed repositories', 'small'),
  text(18, 230, short(recent.join('  /  ') || 'No recent pushes to owned projects', 43), 'mono'))
panel('languages', 'Languages', 'BY BYTES', distribution)

const pushes = [text(18, 67, 'Hour of day', 'muted'), text(366, 67, sum(hours) + ' pushes', 'mono blue', 'end')]
function histogram(values, y, captions, color) {
  const step = 348 / values.length
  const max = Math.max(1, ...values)
  values.forEach((count, i) => {
    const x = Math.round(18 + i * step)
    const h = Math.round(35 * count / max)
    pushes.push(rect(x, y - 35, Math.round(step - 3), 35))
    if (h) pushes.push(rect(x, y - h, Math.round(step - 3), h, color))
    if (captions[i]) pushes.push(text(Math.round(x + step / 2 - 1), y + 15, captions[i], 'small', 'middle'))
  })
}
histogram(hours, 111, { 0: '00', 4: '04', 8: '08', 12: '12', 16: '16', 20: '20', 23: '23' }, 'blue')
histogram(weekdays, 177, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], 'green')
pushes.push(rule(203), text(18, 225, 'Latest public push', 'muted'), text(366, 225, latest || 'None in 30 days', 'mono', 'end'))
panel('activity', 'Push activity', 'PAST 30 DAYS', pushes)

const history = []
for (const [i, y] of [year + 1, year].entries()) {
  const datesInYear = dates.filter(d => d.startsWith(y + '-'))
  const start = new Date(datesInYear[0]).getUTCDay()
  const baseline = 68 + i * 83
  history.push(text(18, baseline, y, 'mono'), text(366, baseline, fmt(sum(datesInYear.map(d => days[d]))) + ' contributions', 'muted', 'end'))
  datesInYear.forEach((d, j) => {
    const x = 18 + Math.floor((j + start) / 7) * 6.5
    history.push(rect(x, baseline + 9 + (j + start) % 7 * 6.5, 5.5, 5.5, 'g' + level(days[d])))
  })
}
history.push(text(18, 226, 'Daily contributions', 'small'), text(252, 226, '0', 'small'))
for (let i = 0; i < 5; i++) history.push(rect(266 + i * 14, 216, 11, 11, 'g' + i))
history.push(text(366, 226, '10+', 'small', 'end'))
panel('history', 'Contribution history', 'PRIOR YEARS', history)

const projects = []
repos.forEach((n, i) => projects.push(text(18 + i * 122, 76, fmt(n), 'num'),
  text(18 + i * 122, 94, ['Owned', 'Stars', 'Forks'][i], 'muted')))
projects.push(rule(106))
featured.forEach(([, language], i) => projects.push(text(18, 127 + i * 22, names[i], 'mono'),
  text(366, 127 + i * 22, short(language, 20), 'blue', 'end')))
projects.push(rule(184), text(18, 205, 'External projects contributed to', 'muted'), text(366, 205, external, 'mono', 'end'))
if (openSource) projects.push(text(18, 226, 'Open source', 'muted'), text(366, 226, 'UB-Lunabotics/ros2_ws', 'mono green', 'end'))
panel('repositories', 'Repositories', 'PUBLIC · NO FORKS', projects)

// Only replace the marked publication list with canonical links from this author.
const original = readFileSync('README.md', 'utf8')
const articles = data.articles.filter(a => /^https:\/\/medium\.com\/@sujaldeshmukh1012\/[a-z0-9-]+-[a-f0-9]{12}$/.test(a.url)
  && typeof a.title === 'string' && a.title.length <= 180 && !/[\r\n]/.test(a.title))
const block = /<!-- medium:start -->[\s\S]*?<!-- medium:end -->/
assert(block.test(original), 'Missing Medium markers')
let readme = original
if (articles.length) {
  const links = articles.slice(0, 3).map(({ title, url }) =>
    `- [${xml(title).replace(/([\\[\]*_`])/g, '\\$1')}](${url}) · Medium`)
  readme = original.replace(block, () => ['<!-- medium:start -->', ...links, '<!-- medium:end -->'].join('\n'))
}
mkdirSync('assets/metrics', { recursive: true })
for (const [file, svg] of Object.entries(panels)) {
  const path = 'assets/metrics/' + file + '.svg'
  assert(readme.includes('src="' + path + '"'))
  writeFileSync(path, svg)
}
if (readme !== original) writeFileSync('README.md', readme)
