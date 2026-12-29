---
id: 001-status-page
status: in-progress # draft | approved | in-progress | parked | done | dropped
---

# Status page with two monitors and alerts

## Why

The AI chat was down for months and nobody noticed. Rayko needs to hear about a failure within minutes,
even if one monitor or one alert channel is itself broken, and to show clients that the projects are
looked after.

## What changes

- In: a public status page for Rayko's own projects; checks of real behaviour; provider status; two
  independent monitors that watch each other; email and Telegram alerts; 90 days of history.
- Out: client projects and private views (they come with the client portal), visitor subscriptions,
  Spanish texts, SMS or calls, automatic repairs.

## How it works

|                   | Primary monitor                          | Backup monitor                               |
| ----------------- | ---------------------------------------- | -------------------------------------------- |
| Runs on           | Cloudflare Worker, every 5 minutes       | GitHub Actions, every 30 minutes             |
| Page              | Served by the Worker, with history       | GitHub Pages, latest results only            |
| Watches the other | Alerts if the backup is over 2 hours old | Alerts if the primary is over 15 minutes old |
| Alerts            | Email (Resend) and Telegram              | Email (Resend) and Telegram                  |

They share no database or server: each reads the other's public results file. The backup page is part of
this site (`/status/`) and reads its results from the `status-data` branch, so new results need no deploy.

## What is checked

| Project   | Check                                                   | Every  |
| --------- | ------------------------------------------------------- | ------ |
| Portfolio | Home page (EN, ES) loads with its expected text         | 5 min  |
| Portfolio | AI chat gives a real answer                             | 60 min |
| Portfolio | Contact form API answers, no email sent                 | 5 min  |
| Portfolio | Contact form's email key is accepted, no email sent     | 60 min |
| Portfolio | A test email is delivered (Resend's test inbox)         | 6 h    |
| Portfolio | GitHub streak API answers with a card                   | 5 min  |
| agent-kit | npm package and Claude Code plugin can be installed     | 60 min |
| agent-kit | Docs home page loads with its expected text             | 5 min  |
| T3Super   | Website and game load with their expected text          | 5 min  |
| T3Super   | Online play and database answer                         | 15 min |
| Providers | GitHub, npm, Vercel, Cloudflare, Groq, Resend, Supabase | 15 min |

The backup runs the same checks on each of its runs, except the chat (every 6 hours), the form's
email key (every hour) and the test email (every 6 hours).

## Capabilities

- `status-checks` — new: what is checked, how often, and what counts as down.
- `status-alerts` — new: when, where and how often Rayko is told.
- `status-page` — new: what visitors see.

## Assumed business rules

- [x] A1 The code lives in this repository, in `status/`, not in a separate one. → decided 2026-12-27
- [x] A2 Version 1 covers the portfolio, agent-kit and T3Super. → confirmed 2026-12-27
- [x] A3 A provider that reports an outage sends an alert; degraded service is only shown on the page and named in related alerts. → changed 2026-12-28 (before: no alert for any provider incident)
- [x] A6 The page shows one "Website" and one "Contact form" line; alerts name the part that failed. → decided 2026-12-28
- [x] A5 Email delivery and T3Super's Supabase are checked directly, not only through their pages. → decided 2026-12-28
- [x] A4 While something stays down, one reminder is sent every 24 hours. → confirmed 2026-12-27

## Limits checked on 2026-12-27 (official docs)

- Cloudflare Workers Free: 5 cron triggers per account (this uses 2), 50 external requests and 10 ms of
  CPU per run. D1 Free: 100,000 rows written per day (this writes about 4,000).
- GitHub Actions: schedules can be delayed or dropped at busy times, and stop in a public repository after
  60 days without activity. The primary's 2-hour rule catches both.
- Resend Free: 100 emails per day, shared with the contact form if it uses the same account.

## Known gaps

- If Cloudflare and GitHub fail at the same time, no alert is sent.
- Both monitors use Resend and Telegram; if both of those fail together, no alert arrives.
- An outage seen by both monitors can send two messages per channel.

## Links

- Knowledge: [[hosting]]
