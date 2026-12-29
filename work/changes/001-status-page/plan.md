# Plan — Status page with two monitors and alerts

## Changes

| Area         | File / object                                                      | Change                                                                                           |
| ------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Shared logic | `status/src/core/`                                                 | Plain TypeScript used by both monitors: service list, checks, up/down rules, messages, page HTML |
| Channels     | `status/src/channels/`                                             | Telegram and Resend senders, each called on its own                                              |
| Primary      | `status/src/worker.ts`, `status/wrangler.jsonc`                    | Cron every 5 minutes, page at `/`, results at `/status.json`                                     |
| Database     | `status/migrations/0001_init.sql`                                  | D1: current state, daily totals, messages to retry                                               |
| Backup       | `status/src/backup.ts`                                             | One run: check, confirm after 2 minutes, compare with the last run, send, write results          |
| Backup page  | `src/pages/status.astro`                                           | `razcue.github.io/status/`: loads the backup's results and links to the primary                  |
| Workflow     | `.github/workflows/status-backup.yml`                              | Minutes 7 and 37 of every hour; publishes `status.json` to the `status-data` branch              |
| Workflow     | `.github/workflows/deploy-status.yml`                              | On changes in `status/`: test, migrate D1, deploy the Worker                                     |
| Checks       | `.github/workflows/ci.yml`, `tsconfig.json`, `status/package.json` | Type-check and test `status/` in CI; keep it out of the site's own type-check                    |
| Docs         | `status/README.md`, `.knowledge/env/hosting.md`, `AGENTS.md`       | Setup, secrets, how to add a service                                                             |

## Decisions

- **One repository.** `status/` has its own `package.json`, like `api/`, and no version of its own: it ships
  in the repository's releases.
- **Results branch.** The backup overwrites a single commit on `status-data` every 30 minutes. `master`, its
  history and its tags are never touched, and no site, API or CI workflow listens to that branch.
- **Backup memory.** What the backup must remember (failures, messages to retry) is kept in the Actions
  cache, not in the public file. If the cache is lost, the worst case is one repeated alert.
- **Tests without a new tool.** Node 22 runs TypeScript tests with `node --test`; the network, the clock and
  both channels are replaced by fakes.
- **Small database use.** The memory and the page's results are one JSON row each, plus one row per service
  and day. A page view reads a single row.
- **Lighter runs.** Checks that aren't due on every run take turns (4 per run) and the history has its own row,
  rebuilt hourly, because the first version used 9 to 15 ms of CPU of the 10 allowed.
- **Split runs.** 1.5.0 still used 7 to 10 ms in regular checks and 14 to 16 ms right after a deploy. The
  limit is per run, so the checks are split between cron triggers.
- **Three schedules.** With two (1.5.1), the checks of every 5 minutes still used 7 to 12 ms, over the limit
  in half of the runs. They are now shared by two runs, and those that take turns keep a third one.
- **An outside timer starts the backup.** GitHub started its schedule twice in 15 hours instead of every 30
  minutes, so cron-job.org starts the workflow at minutes 0 and 30. GitHub's schedule stays as a spare. The
  primary doesn't start it: if it stopped, the backup would stop too.
- **Migrations** follow [[idempotent-migrations]] and [[never-edit-committed-migrations]].

## Secrets

| Name                                            | Cloudflare Worker | GitHub Actions                         |
| ----------------------------------------------- | ----------------- | -------------------------------------- |
| `TELEGRAM_BOT_TOKEN`                            | new               | new                                    |
| `TELEGRAM_CHAT_ID`                              | new               | new                                    |
| `ALERT_EMAIL`                                   | new               | new                                    |
| `RESEND_API_KEY`                                | new               | already set (2025-11-15), to be tested |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | —                 | new, only for deploys                  |

Without a Resend domain, email can only go to the address of the Resend account, so `ALERT_EMAIL` must be
that address.

## Risks

- **T3Super looks down when it is not.** It is a Worker on the same account, and Cloudflare answers error
  1042 to such requests. Fix: the `global_fetch_strictly_public` flag. It only works once deployed, so it is
  checked in production.
- **10 ms of CPU per run on the free plan.** Pages are searched as plain text, not parsed. Measured after
  the first deploy.
- **A broken site release also breaks the backup page**, since both are the same deploy. The primary page
  and both monitors are not affected.
- **GitHub delays or drops scheduled runs.** cron-job.org starts the backup, and the primary alerts after 2
  hours without results. The token it uses can only start, cancel or disable this repository's workflows.
- **The backup needs write access to the repository** to publish results. Only that workflow gets it, and it
  only pushes to `status-data`.
- **Results can look up to 5 minutes older on the backup page**, because GitHub caches raw files.
