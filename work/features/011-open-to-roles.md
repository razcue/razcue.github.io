---
status: done # in-progress | parked | done
---

# Update the Open To roles to current job titles

Assumed business rules: none (roles, preferred role and texts approved by the owner)

- [x] New roles, intro and daily tools line in English and Spanish; same titles in `llms.txt` and the chat profile
  - evidence: `npm run check` 0 errors, build ok, 28 tests pass, `sync-api-profile.mjs --check` up to date
- [x] The section still fits the screen
  - evidence: measured in Chrome from 360×640 to 1920×1080: content is shorter than the screen and nothing overflows sideways
