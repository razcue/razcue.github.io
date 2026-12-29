---
capability: status-checks
---

# Status checks

## Purpose

What the monitors check, how often, and what counts as down.

## Requirements

### status-checks.R1 — Primary schedule

When 5 minutes have passed since its last run, the primary monitor shall run every check that is due and store its result.

#### status-checks.R1.S1 — A healthy page is recorded as up @simple

- Given the portfolio home page answers 200 with its expected text
- When the primary monitor runs
- Then the check is stored as up with its response time

#### status-checks.R1.S2 — The chat is not asked too often @boundary

- Given the chat was checked 55 minutes ago
- When the primary monitor runs
- Then no question is sent to the chat and its last result stays

#### status-checks.R1.S3 — One broken check does not stop the rest @exception

- Given the T3Super address does not resolve
- When the primary monitor runs
- Then T3Super is stored as failed and every other due check is stored

### status-checks.R2 — Backup schedule

When 30 minutes have passed since its last run, the backup monitor shall run its due checks without using any part of the primary monitor.

#### status-checks.R2.S1 — Checks continue without Cloudflare @exception

- Given the primary monitor and its page do not answer
- When the backup monitor runs
- Then it checks every project and publishes its results

#### status-checks.R2.S2 — First run @zero

- Given the backup monitor has no earlier results
- When it runs and everything is up
- Then it publishes the results and sends no recovery message

### status-checks.R3 — Confirming a failure

If a check fails, then the monitor shall mark the service as down only after a second failure in a row.

#### status-checks.R3.S1 — A single failure is ignored @one

- Given a service that is up
- When one check fails and the next one passes
- Then the service stays up and no alert is sent

#### status-checks.R3.S2 — Two failures in a row @boundary

- Given a service that is up
- When two checks in a row fail
- Then the service is marked as down

#### status-checks.R3.S3 — The backup confirms in the same run @interface

- Given a check fails in the backup monitor
- When 2 minutes pass
- Then the backup repeats that check in the same run and marks the service as down if it fails again

#### status-checks.R3.S4 — A seldom check is confirmed soon @boundary

- Given the chat is checked every hour and has just failed
- When the primary monitor runs again 5 minutes later
- Then it asks the chat again and marks it as down if it fails

### status-checks.R4 — Pages

When a page is checked, the monitor shall count it as failed unless it answers 200 with its expected text within 10 seconds.

#### status-checks.R4.S1 — Wrong content @exception

- Given the docs address answers 200 with a page that lacks the expected text
- When it is checked
- Then the check fails with the reason "unexpected content"

#### status-checks.R4.S2 — Too slow @boundary

- Given a page that has not answered after 10 seconds
- When it is checked
- Then the check fails with the reason "timeout"

#### status-checks.R4.S3 — Blog comments @interface

- Given an article that already has comments
- When Giscus cannot read them from GitHub
- Then the check of the blog comments fails

### status-checks.R5 — AI chat

When the chat is checked, the monitor shall send it a short question and count it as failed unless it gives a real answer.

#### status-checks.R5.S1 — Real answer @simple

- Given the chat works
- When the monitor asks its question
- Then the check passes

#### status-checks.R5.S2 — Canned apology @exception

- Given the chat answers 200 with "Sorry, I could not generate a response."
- When the monitor asks its question
- Then the check fails with the reason "no real answer"

#### status-checks.R5.S3 — Rate limited @boundary

- Given the chat answers 429
- When the monitor asks its question
- Then the last result stays and the service is not marked as down

### status-checks.R6 — Contact form

When the contact form is checked, the monitor shall confirm, without sending an email, that its API answers and that its email key is accepted.

#### status-checks.R6.S1 — API answers @simple

- Given the contact API works
- When the monitor sends an empty form
- Then the API answers 400 "All fields are required", the check passes and no email is sent

#### status-checks.R6.S2 — API broken @exception

- Given the contact API answers 500
- When the monitor sends an empty form
- Then the check fails

#### status-checks.R6.S3 — Email key rejected @exception

- Given Resend no longer accepts the form's key
- When the form's email is checked
- Then the check fails, although the form itself still answers

### status-checks.R7 — Providers

When a provider's public status is read, the monitor shall store it as working, degraded, outage or unknown.

#### status-checks.R7.S1 — Provider incident @simple

- Given Vercel reports a major incident
- When its status is read
- Then Vercel is stored as outage

#### status-checks.R7.S2 — Status feed unreachable @exception

- Given the Groq status address does not answer
- When it is read
- Then Groq is stored as unknown, not as outage

### status-checks.R8 — Free plan limit

The primary monitor shall make at most 45 external requests per run.

#### status-checks.R8.S1 — Everything due at once @boundary

- Given every check is due and a down alert must go to both channels
- When the primary monitor runs
- Then it makes 45 external requests or fewer

### status-checks.R9 — Email delivery

When email delivery is checked, the monitor shall send an email to Resend's test inbox and count it as failed unless Resend delivers it.

#### status-checks.R9.S1 — Delivered @simple

- Given Resend works
- When the monitor sends its test email
- Then the check passes and no person receives the email

#### status-checks.R9.S2 — Accepted but not delivered @exception

- Given Resend accepts the test email and then reports it as bounced, or never as delivered
- When the monitor looks at the email again
- Then the check fails

#### status-checks.R9.S3 — Quota @boundary

- Given Resend answers 429
- When the reason is a used up quota
- Then the check fails, while for a busy moment the last result stays

### status-checks.R10 — Database

When a Supabase database is checked, the monitor shall count it as failed unless Postgres itself answers.

#### status-checks.R10.S1 — Postgres answers @simple

- Given the T3Super database works
- When the monitor asks for a table that visitors may not read
- Then Postgres refuses, the check passes and no data is read

#### status-checks.R10.S2 — Paused project @exception

- Given Supabase has paused the project
- When the monitor asks for the table
- Then the check fails with the reason "the Supabase project is paused"

### status-checks.R11 — Online play

When online play is checked, the monitor shall call the game's own server function without a player's session and count it as failed unless that function refuses.

#### status-checks.R11.S1 — The function is missing @exception

- Given Supabase answers in place of the function
- When online play is checked
- Then the check fails

### status-checks.R12 — Light runs

While nothing has failed, the primary monitor shall run at most 4 of the checks that are not due on every run.

#### status-checks.R12.S1 — Checks take turns @many

- Given 8 slow checks are due at the same time
- When the primary monitor runs twice
- Then each run does 4 of them, the oldest first

#### status-checks.R12.S2 — History @boundary

- Given the history was rebuilt 5 minutes ago and nothing changed
- When the primary monitor runs
- Then the history is not rebuilt until an hour has passed or a service goes down or recovers

#### status-checks.R12.S3 — Three runs @interface

- Given the free plan limits the CPU time of each run
- When 5 minutes pass
- Then two runs share the checks of every 5 minutes, and a third one does those that take turns

### status-checks.R13 — npm package

When the agent-kit package is checked, the monitor shall count it as failed unless npm offers a version and its file.

#### status-checks.R13.S1 — File missing @exception

- Given npm lists a version whose file cannot be downloaded
- When the package is checked
- Then the check fails

### status-checks.R14 — Claude Code plugin

When the agent-kit plugin is checked, the monitor shall count it as failed unless its repository can be cloned and its marketplace leads to the plugin.

#### status-checks.R14.S1 — Installable @simple

- Given the repository is public and its marketplace names the plugin's folder
- When the plugin is checked
- Then the check passes

#### status-checks.R14.S2 — Not installable @exception

- Given a private repository, an invalid marketplace or a renamed folder
- When the plugin is checked
- Then the check fails
