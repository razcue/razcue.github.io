---
status: done # in-progress | parked | done
---

# Remove the old projects and stop the chat calling every project open source

Assumed business rules: none

- [x] Five old projects removed from the site texts (EN and ES), chat and Alexa data, with their unused images
  - evidence: a search for their names in the repository and in the build finds nothing
- [x] The chat knows which projects are open source
  - evidence: `api/lib/profile.json` marks agent-kit and Blue CSS as open source and T3Super as not
