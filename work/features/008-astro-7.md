---
status: done # in-progress | parked | done
---

# Move the site to Astro 7

Assumed business rules: none

- [x] Astro 6 → 7 (Vite 8), MDX 8, Preact integration, RSS, UnoCSS 66.15 and the linter plugins
  - evidence: build passes with one Vite version; `npm audit` 24 → 10, critical 1 → 0; same text on all 11
    pages, and feeds, sitemap and `llms.txt` identical
- [x] `puppeteer` 24 → 26
  - evidence: resume PDF and social images generated
- [x] Compare every page with the previous build (desktop and phone, light and dark, real screen heights)
  - evidence: found that the new UnoCSS gives `flex-0` a rule, which wrapped the name on phones: class
    removed from `ProfileHeader.tsx`. `short:space-y-1` now works, so the "open to" lists are tighter on
    short phones, as intended. Everything else matches
- [x] Fix the type-check, which crashed because npm mixed two versions of `@emnapi`
  - evidence: `overrides` in `package.json` pins `@emnapi/runtime` 1.11.3 for `@astrojs/astro2tsx`; format,
    lint, types and build pass on a clean `npm ci`. Remove the pin when `@astrojs/check` no longer needs it
- Left: 10 alerts from `css-what` and `domutils`, inside the build tools of Astro and Preact, without a
  compatible fix. They only read this site's own files during the build.
