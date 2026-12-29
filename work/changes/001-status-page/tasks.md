# Tasks — Status page with two monitors and alerts

## 1. Shared logic (no accounts needed)

- [x] T1 Set up `status/`: package, types, test command, CI job
  - evidence: `npm run type-check` clean; CI job added
- [x] T2 (status-checks.R4, R5, R6, R7) Page, chat, contact form and provider checks, with tests
  - evidence: `npm test`: 56 passed, 0 failed
- [x] T3 (status-checks.R3, status-alerts.R1, R3, R4, R8) Up/down rules and when to send, with tests
  - evidence: same run
- [x] T4 (status-alerts.R2, R9.S2) Email and Telegram senders with retry, with tests
  - evidence: same run
- [x] T5 (status-alerts.R7) Weekly summary in Havana time, with tests
  - evidence: same run, including the summer clock change

## 2. Primary monitor

- [x] T6 (status-checks.R1, R8) Worker, D1 migration and schedule, tested locally
  - evidence: `npm test`, and `wrangler dev` with a local D1: one scheduled run checked the 7 live services, all up
- [x] T7 (status-alerts.R5) Alert when the backup is over 2 hours old
  - evidence: `npm test`
- [x] T8 (status-page.R1, R2, R3, R5, R6) Page with 90 days of history and `status.json`
  - evidence: `npm test`; browser at 360 and 1280 px

## 3. Backup monitor

- [x] T9 (status-checks.R2, R3.S3) Backup run and its workflow
  - evidence: `npm test`; a real local run checked the 7 services. The workflow itself runs for the first time after the push
- [x] T10 (status-alerts.R6) Alert when the primary page or its results fail
  - evidence: `npm test`; the real run noticed that the primary page is not deployed yet
- [x] T11 (status-page.R3, R4, R5, R6) `/status/` page on this site, linked both ways
  - evidence: browser at 360 and 1280 px, with results up, down and missing

## 4. Go live

- [x] T12 Rayko: create the Telegram bot, the Cloudflare token and the secrets
  - evidence: `wrangler secret list` and `gh secret list` show every name; the first live run found the 7 services up
- [x] T17 (status-page.R1.S3) Providers inside each project
  - evidence: `npm test`; both pages in the browser at 360 and 1280 px
- [x] T18 (status-checks.R3.S4, R6.S3, R9, R10, R11; status-alerts.R8) Check email, database and online play directly; alert on provider outages
  - evidence: `npm test`; the T3Super checks passed against the live project; a fake Resend key was rejected
- [x] T19 (status-checks.R12) Less CPU per run: checks take turns, history rebuilt hourly, one grouped write
  - evidence: `npm test`; simulated day: 10 requests per run on average (13 before, with 5 services less)
- [x] T13 Release 1.4.0 (minor: new page), committed and pushed by Rayko
  - evidence: commit b2bae24; the 4 deploys passed; the main page shows the 12 services up
- [x] T20 (status-page.R1.S4; status-checks.R13, R14) One line per service on the page; check the npm package and the plugin
  - evidence: `npm test`; both new checks passed against npm and GitHub
- [x] T14 (status-alerts.R9.S1) Search both pages, both results files and the run logs for secrets
  - evidence: no secret in both live pages, both results files, the deploy logs or the backup logs
- [x] T15 Force a failure and a recovery on a test address, on both monitors and both channels
  - evidence: 2026-12-28, two rounds on both monitors: Rayko received every "down" and "up again" by email and Telegram
- [x] T21 (status-checks.R12.S3) Split the main monitor's checks between two runs
  - evidence: `npm test`; CPU time in production is part of T16
- [x] T22 (status-checks.R12.S3) Share the checks of every 5 minutes between two runs
  - evidence: `npm test`; CPU time in production is part of T16
- [x] T23 (status-alerts.R5) Start the backup from cron-job.org, because GitHub skips most of its schedule
  - evidence: 2026-12-29, started at 11:00:06 UTC by the timer and finished without errors; docs and `hosting` updated
- [x] T16 Check the CPU time in production (1.4.0: 6 to 15 ms; 1.5.0: 7 to 10 ms; 1.5.1: 3 to 18 ms)
  - evidence: 2026-12-29, 1.5.2, 24 runs in 40 minutes: 3 to 15 ms, 4 over 10 ms, none stopped by Cloudflare. Accepted: a stopped run is repeated by the next one, 5 minutes later, and the backup alerts when the results are over 15 minutes old

## Verification

One row per scenario, filled in while building. Tests start their name with the scenario id.

| Scenario          | Evidence (test or check)                                                                | Result |
| ----------------- | --------------------------------------------------------------------------------------- | ------ |
| status-page.R4.S1 | browser: `/status/` built page shows the backup's results with no request to Cloudflare | ✅     |
| status-page.R6.S1 | browser at 360 px, both pages: no sideways scroll, every state written as text          | ✅     |
