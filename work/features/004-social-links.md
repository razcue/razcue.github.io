---
status: done
---

# Link the dev.to and Bluesky profiles

Assumed business rules: none

- [x] Links below the menu (desktop) and beside the copyright line (phones)
  - evidence: checked in Chrome at 1568, 375 and 320 px (Spanish, light and dark); 28px tap targets
- [x] Profiles in the structured data, `llms.txt` and the chat profile, from `src/data/social.ts`
  - evidence: found in the built pages and `llms.txt`; `sync-api-profile --check` and API type-check pass
