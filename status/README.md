# Status

Two independent monitors behind the public status page. Spec and plan:
[`work/changes/001-status-page/`](../work/changes/001-status-page/proposal.md).

|           | Primary                               | Backup                                    |
| --------- | ------------------------------------- | ----------------------------------------- |
| Runs on   | Cloudflare Worker, every 5 minutes    | GitHub Actions, about every 30 minutes    |
| Entry     | `src/worker.ts`                       | `src/backup.ts`                           |
| Page      | https://status.razcue-dev.workers.dev | https://razcue.github.io/status/          |
| Remembers | D1 database `status`                  | Actions cache                             |
| Publishes | `/status.json`                        | `status.json` on the `status-data` branch |

Both use the same checks (`src/core/services.ts`), rules (`src/core/rules.ts`) and messages, and each
sends to email and Telegram by itself.

## Commands

```bash
npm install
npm run type-check && npm test
npx wrangler d1 migrations apply status --local   # once, before the next one
npm run dev                                       # then open /__scheduled to run the checks
```

`RESEND_API_KEY=… npm run check:email` tries a Resend key: it sends one email to Resend's test inbox.

The local run checks the live services, including one real question to the AI chat.

## Watch something new

Add it to `src/core/services.ts` with a check from `src/core/checks.ts`. The list is public: client
projects don't belong here. Both monitors pick it up on their next deploy or run.

Services of a project with the same `name` share one line on the page; give each a `part`, which its alerts
mention.

A check that isn't due on every run (`every` above 0) takes turns with the others, to stay within the
Worker's 10 ms of CPU. For the same reason the Worker has three schedules (`SCHEDULES` in
`src/core/config.ts`): two share the checks of every 5 minutes, and one does those that take turns.

| Checked directly   | How                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------ |
| Contact form email | `GET /api/contact` asks Resend whether the form's own key is accepted; sends nothing |
| Email delivery     | One email to Resend's test inbox every 6 hours, from each monitor (8 a day)          |
| T3Super database   | The refusal to read a closed table comes from Postgres, so it proves that it works   |
| Blog comments      | Giscus reads the discussion of an article that already has one                       |
| npm package        | npm offers a version and its file can be downloaded                                  |
| Claude Code plugin | The repository can be cloned and its marketplace leads to the plugin                 |
| Online play        | The `match` function refuses a call without a session, before doing anything         |

With a Resend key that may only send, delivery counts as passed when Resend accepts the email. A key with
full access also confirms that it was delivered.

## First setup

Do this **before** the first push. The backup starts by itself once its workflow is on `master`.

1. **Database.** Run `npx wrangler login` and `npx wrangler d1 create status`, then put the new
   `database_id` in `wrangler.jsonc` (it isn't a secret).
2. **First deploy.** `npx wrangler d1 migrations apply status --remote`, then `npm run deploy`.
3. **Worker secrets.** `npx wrangler secret put <NAME>` for `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`,
   `RESEND_API_KEY` and `ALERT_EMAIL`.
4. **GitHub secrets.** `gh secret set <NAME>` for the same four, plus `CLOUDFLARE_ACCOUNT_ID` and
   `CLOUDFLARE_API_TOKEN` (permissions: Workers Scripts edit, D1 edit).

5. **Backup timer.** GitHub skips most scheduled runs, so [cron-job.org](https://cron-job.org) starts the
   backup every 30 minutes, with this request:

   - `POST https://api.github.com/repos/razcue/razcue.github.io/actions/workflows/status-backup.yml/dispatches`
   - Body: `{"ref":"master"}`
   - Headers: `Authorization: Bearer <token>`, `Accept: application/vnd.github+json` and
     `Content-Type: application/json`

   The token is a fine-grained one for this repository only, with Actions set to read and write. When it
   expires, the primary reports that the backup stopped: create a new one and replace it in cron-job.org.

`ALERT_EMAIL` must be the address of the Resend account: without a domain of your own, Resend delivers
nowhere else.
