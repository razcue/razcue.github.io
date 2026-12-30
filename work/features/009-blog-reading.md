---
status: done # in-progress | parked | done
---

# Make blog articles easier to read and explore

Assumed business rules: none

- [x] Narrower text: 44rem lines inside a 50rem column (the user asked for more than 38 and 45); code, tables and charts use the whole column
  - evidence: 110–115 → 81–85 characters per line on 1024, 1366 and 1920 px screens; text is 18px from
    1024 px; phones keep their size
- [x] Table of contents from the article's main sections: beside the text from 1280 px, collapsible below
  - evidence: all 6 articles: every link has its section; a click lands on it and marks it as current
- [x] Two articles to read next: shared tags first, then the newest, in the reader's language
  - evidence: `tests/related-posts.test.mjs` (5 tests); no two articles share a tag today, so the newest show
- [x] No changes on the other pages (`body` now uses `overflow-x: clip`, needed by `position: sticky`)
  - evidence: 54 sections compared with 1.8.2: at most 10 colour values differ (anti-aliasing)
- [x] Bullets and numbers in the article lists (the CSS reset removed them)
  - evidence: every list directly in the 6 articles has its marker; the timeline list has none
