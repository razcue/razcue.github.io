---
capability: status-page
---

# Status page

## Purpose

What visitors see: whether Rayko's projects work now and how reliable they have been.

## Requirements

### status-page.R1 — Current state

The status page shall show an overall state, the state of each project's services and providers, and the time of the last check.

#### status-page.R1.S1 — All working @simple

- Given every service is up
- When a visitor opens the page
- Then it says "All systems operational" and lists each project's services as up

#### status-page.R1.S2 — Something is down @exception

- Given the chat is down and the rest is up
- When a visitor opens the page
- Then the overall state says that some services are down and the chat is shown as down since its start time

#### status-page.R1.S3 — Providers by project @many

- Given Vercel reports degraded service
- When a visitor opens the page
- Then each project lists only the providers it uses, and Vercel is shown as degraded under Portfolio

#### status-page.R1.S4 — Parts of one service @interface

- Given the Spanish website is down and the English one is up
- When a visitor opens the page
- Then a single "Website" line is shown as down, and the alert says that the Spanish part failed

### status-page.R2 — History

The primary status page shall show each service's daily state and uptime for the last 90 days.

#### status-page.R2.S1 — New service @zero

- Given a service added today
- When a visitor opens the page
- Then earlier days show "no data" and do not count towards its uptime

#### status-page.R2.S2 — Oldest day @boundary

- Given results from 91 days ago
- When a visitor opens the page
- Then that day is not shown

### status-page.R3 — Old results

If the results are more than 15 minutes old on the primary page or 2 hours old on the backup page, then the page shall say that they are out of date.

#### status-page.R3.S1 — The monitor stopped @exception

- Given the last results are 30 minutes old and every service was up
- When a visitor opens the primary page
- Then it says that the results are out of date and does not say "All systems operational"

### status-page.R4 — Two addresses

The status page shall be available at two addresses, one on Cloudflare and one on GitHub Pages, that link to each other.

#### status-page.R4.S1 — Cloudflare is down @exception

- Given the primary page does not load
- When a visitor opens the backup page
- Then it shows the backup monitor's latest results

### status-page.R5 — Public information only

The status page and its results files shall show service names, states and times, without error details.

#### status-page.R5.S1 — Technical error @exception

- Given the chat failed with a technical error message
- When a visitor opens the page or its results file
- Then the chat is shown as down and the error message is absent

### status-page.R6 — Accessible on phones

The status page shall fit a 360-pixel-wide screen and give every state as text as well as colour.

#### status-page.R6.S1 — Small phone @boundary

- Given a 360-pixel-wide screen
- When a visitor opens the page
- Then nothing scrolls sideways and each state can be read as text
