---
status: done
---

# Safe security updates, small fixes and a more useful chat

Assumed business rules: none

- [x] Compatible security updates (`npm audit fix`)
  - evidence: site 45 → 24 known vulnerabilities, API 41 → 38, status 0; the rest need major versions
- [x] Chat: short links, starter questions, conversation handed to the contact form
  - evidence: `npm test`, 22 pass; browser run in English and Spanish at 1366 and 375 px, with a sample reply
- [x] Instagram profile on the site and in the chat
  - evidence: checked in the built pages and by eye on desktop and phone
- [x] Chat window kept inside the screen
  - evidence: measured at 1366×768, 1366×620, 1920×1000 and 1024×700
- [x] Contact API: visitor text escaped, length and hourly limits
  - evidence: handler run locally with the email service replaced
- [x] Resume menu, screen reader labels, Blog icon, About paragraph, accessibility minimum in CI
  - evidence: no button inside a link; Escape closes the menu; labels in Spanish on `/es/`
