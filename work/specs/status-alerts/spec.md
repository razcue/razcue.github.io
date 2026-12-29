---
capability: status-alerts
---

# Status alerts

## Purpose

When, where and how often Rayko is told that something failed or recovered.

## Requirements

### status-alerts.R1 — Down alert

When a service is marked as down, the monitor that detected it shall send one alert with the service, the reason, the time and a link to the status page.

#### status-alerts.R1.S1 — One service goes down @one

- Given the chat was up
- When it is marked as down
- Then one alert names the chat, the reason and the time in Havana

#### status-alerts.R1.S2 — Several go down together @many

- Given 3 services are marked as down in the same run
- When the alert is sent
- Then one message lists the 3 services

#### status-alerts.R1.S3 — Still down @boundary

- Given a down alert was sent 5 minutes ago
- When the next check also fails
- Then no new message is sent

### status-alerts.R2 — Two separate channels

When a monitor sends a message, it shall send it to email and to Telegram independently of each other.

#### status-alerts.R2.S1 — Both arrive @simple

- Given both channels work
- When a down alert is sent
- Then it arrives by email and by Telegram

#### status-alerts.R2.S2 — Telegram fails @exception

- Given Telegram answers with an error
- When a down alert is sent
- Then the email is sent and Telegram is tried again on the next run

#### status-alerts.R2.S3 — Email quota used up @exception

- Given Resend answers 429
- When a down alert is sent
- Then the Telegram message is sent and the email is tried again on the next run

### status-alerts.R3 — Recovery

When a service that was reported as down passes a check, the monitor shall send one recovery message with how long it was down.

#### status-alerts.R3.S1 — Service recovers @simple

- Given the chat was reported as down 40 minutes ago
- When its check passes
- Then one message says that the chat is up again after 40 minutes

#### status-alerts.R3.S2 — Never reported @boundary

- Given a service failed once and was not marked as down
- When its next check passes
- Then no message is sent

### status-alerts.R4 — Reminder

While a service stays down, the monitor shall send a reminder every 24 hours.

#### status-alerts.R4.S1 — A day later @boundary

- Given the last message about a down service was sent 24 hours ago
- When its check fails again
- Then one reminder is sent with the total time down

### status-alerts.R5 — The primary watches the backup

If the backup monitor's results are more than 2 hours old, then the primary monitor shall send an alert.

#### status-alerts.R5.S1 — The backup stopped @exception

- Given the backup's last results are 2 hours and 5 minutes old
- When the primary monitor runs
- Then one alert says that the backup monitor stopped

#### status-alerts.R5.S2 — The backup is late @boundary

- Given the backup's last results are 1 hour and 55 minutes old
- When the primary monitor runs
- Then no alert is sent

### status-alerts.R6 — The backup watches the primary

If the primary status page does not load or its results are more than 15 minutes old, then the backup monitor shall send an alert.

#### status-alerts.R6.S1 — The page is down @exception

- Given the primary status page does not answer twice, 2 minutes apart
- When the backup monitor runs
- Then one alert says that the status page is down and links to the backup page

#### status-alerts.R6.S2 — The page loads with old results @boundary

- Given the primary page loads and its results are 20 minutes old
- When the backup monitor runs
- Then one alert says that the primary monitor stopped

### status-alerts.R7 — Weekly test

When Monday 09:00 Havana time arrives, each monitor shall send a summary of the week to both channels.

#### status-alerts.R7.S1 — Quiet week @zero

- Given nothing failed during the week
- When Monday 09:00 arrives
- Then each monitor sends "all OK" by email and by Telegram

#### status-alerts.R7.S2 — Late schedule @boundary

- Given GitHub delays the Monday run to 10:20
- When the backup monitor runs
- Then it sends that week's summary once

### status-alerts.R8 — Provider incidents

When a provider reports an outage, the monitor shall send an alert that names the projects that use it.

#### status-alerts.R8.S1 — Degraded service @zero

- Given Vercel reports degraded service and every service is up
- When the monitor runs
- Then no message is sent and the page shows the incident

#### status-alerts.R8.S2 — Incident with impact @exception

- Given Groq reports an outage and the chat is marked as down
- When the alert is sent
- Then it says that Groq reports an outage

#### status-alerts.R8.S3 — Outage without impact @simple

- Given Vercel reports an outage and every service is up
- When the monitor reads its status
- Then one alert says that Vercel, provider of Portfolio, is down, and another says when the outage ends

### status-alerts.R9 — Secrets

The monitors shall read tokens, the chat ID and the alert address only from each platform's secret storage.

#### status-alerts.R9.S1 — Nothing is exposed @interface

- Given the public repository, both pages, both results files and the public run logs
- When they are searched for the secret values
- Then none is found

#### status-alerts.R9.S2 — A secret is missing @exception

- Given the Telegram token is not set
- When an alert is sent
- Then the email is sent and it says that Telegram is not configured
