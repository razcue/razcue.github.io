---
status: done # in-progress | parked | done
---

# Match the resume to the portfolio, add Blue CSS and drop the posts calendar

Assumed business rules: none

- [x] Resume, CV and knowledge bases (EN and ES) match the site: headline, summary, projects and daily tools
  - evidence: both PDFs built and read: resume 1 page, CV 3 pages; a Spanish test config doesn't inherit the English headline or projects
- [x] No posts calendar: file deleted, `social-posts` skill, `AGENTS.md` and `social/README.md` updated
  - evidence: a search for "calendar" only finds the rule that there is none
- [x] Blue CSS on the site (EN and ES), resume, CV, knowledge bases, chat profile, `llms.txt` and `job-hunt` skill
  - evidence: docs and npm package `@razcue/blue-css` 0.1.1 checked online; `sync-api-profile.mjs --check` up to date
- [x] Three projects fit on one screen
  - evidence: measured in Chrome from 360×640 to 1920×1080: the last card ends above the footer and no button text is cut
