---
status: done
---

# Social post templates

Assumed business rules: none

- [x] Four templates (article, carousel, feature, before/after) in three sizes and two languages
  - evidence: `npm run social -- --all` makes 46 images; reviewed by eye
- [x] Post files are checked, and texts that don't fit are reported
  - evidence: `npm test`; a text that is far too long fails and names the image
- [x] A caption per network, with its length limit, and the `social-posts` skill with its calendar
  - evidence: `npm test`, 12 pass; captions written for the four examples
- [x] Instructions in `social/README.md`
