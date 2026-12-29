# Engineering dashboard setup

The initial six SVGs in `assets/metrics/` use public GitHub data collected locally on December 29, 2026. The calendar ends on the last complete UTC day. The first live run requires the setup below.

## Enable daily updates

1. Sign in as **sujaldeshmukh1012**. In [Developer settings → Personal access tokens → Tokens (classic)](https://github.com/settings/tokens/new), give the token a name and an expiration. **Leave every scope unchecked.** Generate the token and copy it directly to GitHub's secret form. Keep it out of chat, files and logs.
2. Open [repository Settings → Secrets and variables → Actions](https://github.com/sujaldeshmukh1012/sujaldeshmukh1012/settings/secrets/actions). Choose **New repository secret**, name it `METRICS_TOKEN` and save the value. Replace this secret before the token expires.
3. Review the local diff. Once approved, publish the README, workflow, both scripts, setup guide and six SVGs together on `main`. Ensure Actions is enabled and the branch allows GitHub Actions to commit.
4. Open [Actions → Engineering metrics](https://github.com/sujaldeshmukh1012/sujaldeshmukh1012/actions/workflows/engineering-metrics.yml), choose **Run workflow**, select `main` and run it. Check both jobs and inspect the profile in light and dark mode. No commit is expected if the output matches.

## What runs

- The workflow runs daily at 09:17 UTC (04:17 EST or 05:17 EDT) and on manual dispatch from the default branch. Concurrency is limited to one run. There is no push trigger.
- All cards and Medium links stay static until the secret is configured. The first run adds lines added and removed, replaces the initial count of reviewed pull requests with review contributions, and refreshes the other counters.
- [Metrics v3.34](https://github.com/lowlighter/metrics/releases/tag/v3.34) is pinned to its published tag's full commit SHA. The upstream commit is unsigned. Its composite action pulls a version-tagged container. The collection job has only `contents: read`. Raw JSON stays on the runner. A one-day artifact passes public aggregates, selected projects and article links to the publisher.
- Only the publisher has `contents: write`, via the built-in `GITHUB_TOKEN`. It commits all changed panels and the marked Medium list together. A failed collection or render leaves the previous dashboard in Git. If contributor statistics are still being computed, retry the workflow later.
- The [Medium feed](https://medium.com/feed/@sujaldeshmukh1012) supplies up to three posts starting with the AETHER article. An empty or unavailable feed preserves existing links.

## Data and permissions

[No scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps) are needed for the enabled plugins. [This Metrics release](https://github.com/lowlighter/metrics/blob/v3.34/source/app/action/index.mjs) rejects fine-grained PATs. The workflow rejects scoped tokens. Optional organization membership features may require `read:org`, package data `read:packages`, and private repository access `repo`. These are disabled. Do not add them or `public_repo` to this token.

- Calendars follow GitHub's contribution visibility. If you share anonymized private totals on your profile, GitHub can include them. Turn off **Contribution settings → Private contributions** to exclude them.
- Languages and line counts cover owned non-forks excluding the profile repository. Lines include all contributors in available GitHub statistics. Only this profile repository is checked out. In-depth language analysis is off.
- [GitHub changed push event payloads](https://github.blog/changelog/2025-08-08-upcoming-changes-to-github-events-api-payloads/). The charts use up to 300 public events over 30 days in `America/New_York`. Recent languages are primary languages of recently pushed owned projects. No commit messages or patches are displayed.
- External projects count repositories returned by Metrics for commits and pull requests. The rover workspace is highlighted only when present among contributions with an MIT license.
