---
name: hosting
title: Hosting, API and outside services
type: reference
status: active
tags: [deploy, api, groq, vercel]
summary: Site on GitHub Pages, api/ on Vercel, both deployed by a push to master; the chat and Alexa use Groq, which retires models and blocks Cuba.
---

- Site: https://razcue.github.io (GitHub Pages). API: https://razcue-github-io.vercel.app/api/ (Vercel).
  A push to `master` deploys both; the API only when its own paths change.
- `PUBLIC_API_URL` ends in `/api/`. Runtime keys (Groq, Resend) are set in Vercel, never in the repo.
- Groq calls go through `api/lib/groq.ts`: a model list with a fallback, plus an optional `GROQ_MODEL`.
  The model used until 2026-08-16 was retired and the chat stayed down for months unnoticed: when the
  chat fails, check https://console.groq.com/docs/deprecations first.
- Groq can't be reached from the development network, so test `api/api/chat.ts` with a stubbed `fetch`
  and confirm with a real message after deploying.
- `GET /api/streak` parses GitHub's public contributions page. If GitHub changes that markup it answers
  502 and the homepage hides the card.
- Analytics: Umami Cloud, on only when the `PUBLIC_UMAMI_WEBSITE_ID` repository variable is set. Events are
  resume-download, project-click, chat-message (never the text) and contact-sent.
- Status monitors (`status/README.md`): the primary is a Cloudflare Worker with a D1 database, the backup a
  GitHub Actions workflow that overwrites the `status-data` branch every 30 minutes. That branch holds only
  results: never merge it or build from it.
- cron-job.org starts the backup, because GitHub skips most scheduled runs (2 in 15 hours on 2026-12-29). It
  uses a fine-grained token that expires: a "Backup monitor" alert usually means that it has to be renewed.
- Workers Free allows 10 ms of CPU per run and 5 schedules per account; the status monitor uses 3 of them.
- A Worker can't fetch another Worker of the same account (error 1042) without the
  `global_fetch_strictly_public` flag, and the flag has no effect locally.
