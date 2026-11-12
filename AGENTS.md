# AGENTS.md

Project-specific configuration and guidelines for AI agent interactions.

---

## Project Overview

- **Type:** Personal portfolio website
- **Framework:** Astro + Preact (React-compatible API via `preact/compat`) + TypeScript
- **Styling:** UnoCSS (Tailwind-compatible utilities, preset-wind4)
- **Deployment:** GitHub Pages + Vercel (serverless)

---

## Resume Build

For resume building tasks, see `resume-build/` for standalone resume generation.

**Trigger:** When user mentions resume, CV, PDF generation

**Skills:**

- `resume-build` skill: Builds tailored and hybrid PDF resumes

**Key Files:**

- `resume-build/configs/` - Resume configurations
- `resume-build/KNOWLEDGE_BASE.md` - Profile knowledge base

---

## Job-Hunt Workflow

Deep job search and application prep, see `job-hunt/AGENTS.md` and the `job-hunt` skill.

**Trigger:** "run job-hunt", "find jobs", "prepare application"

**Rules:** never send emails or apply; never record companies in tracked files (the repo is public).
All output (briefs, emails, tailored resumes) goes to `job-hunt/applications/`, which is git-ignored.

**Key Files:**

- `job-hunt/data/sources.json` - Job boards and careers pages to search

---

## Blog Article Workflow

For a new article, use the project skill `blog-article` (`.claude/skills/blog-article/SKILL.md`): a
click-option brainstorming session (ideas, angle, title, outline) that locks a brief before any writing.
To rewrite or review an article, use `bilingual-blog-post` (`.claude/skills/bilingual-blog-post/SKILL.md`),
which holds the full file conventions. Summary of the process:

### 1. Brainstorm & Research

- Run the brainstorming rounds in `blog-article` (click options; the agent proposes ideas, titles and outlines)
- Research the topic to gather data, sources, and both sides of any debate
- Identify key angles and unique perspectives

### 2. Create English Article First

- Location: `src/content/blog/en/`
- Filename format: `{slug}.mdx` (kebab-case, e.g., `ai-bubble-debate-2026.mdx`)
- Follow existing article structure:
  - Frontmatter with title, description, pubDate, heroImage, tags, locale, readingTime
  - Import React components as needed
  - Sections: intro, body with h2/h3, personal criteria table, bottom line, resources, follow-up
- Create React components in `src/components/` for data visualizations

### 3. Generate Images

- **OG Image**: `public/blog-images/{slug}-og.svg`
  - 1200x630 viewBox, include title, key points, author credit
  - Use gradients matching site theme
- **Hero Image**: Convert OG to WebP using sharp (the 640px `{slug}-hero-640.webp` variant used in
  `srcset` is generated automatically by `scripts/responsive-images.mjs` before every build)
  ```bash
  node -e "
  const sharp = require('sharp');
  const fs = require('fs');
  const svg = fs.readFileSync('public/blog-images/{slug}-og.svg');
  sharp(svg).resize(1200,630).webp({quality:90}).toFile('public/blog-images/{slug}-hero.webp');
  "
  ```

### 4. Sitemap and llms.txt

- Generated at build time from the blog collection (`src/pages/sitemap.xml.ts`, `src/pages/llms.txt.ts`); nothing to edit by hand

### 5. Preview & Iterate

- Run `npm run build` to verify
- Preview in browser to check styling
- Wait for user feedback and fix issues

### 6. Create Spanish Article (only after EN is approved)

- Location: `src/content/blog/es/`
- **Same English filename/slug as the EN article** (e.g. `es/ai-bubble-debate-2026.mdx`), so switching language only toggles `/es`
- Translate content maintaining structure and tone

### Article Structure Reference

```mdx
---
title: 'Article Title'
description: 'Meta description'
pubDate: YYYY-MM-DD
heroImage: '/blog-images/{slug}-hero.webp'
tags: ['tag1', 'tag2']
draft: false
featured: false
readingTime: X
locale: 'en'
---

import ComponentName from '../../../components/ComponentName';

## Section Title

Content here...

<div className="my-6 p-4 bg-accent/10 border-l-4 border-accent rounded-r-lg">
  <p className="text-text-primary">
    <strong>Key point:</strong> Details
  </p>
</div>

### Subsection

- Bullet point 1
- Bullet point 2

<ComponentName />

---

## My Personal Criteria

| Criterion | My Assessment |
| --------- | ------------- |
| Question? | ✅ Answer     |

---

## Resources

- [Link title](URL)
- [Link title](URL)

---

## Follow Up

_Call to action_
```

### Image Naming Convention

- OG: `{slug}-og.svg`
- Hero: `{slug}-hero.webp`

---

## Global Skills

| Skill                   | Use Case                                   |
| ----------------------- | ------------------------------------------ |
| `seo-audit`             | Audit portfolio for SEO issues             |
| `frontend-design`       | Build UI components, landing pages         |
| `web-design-guidelines` | Review UI for accessibility/best practices |
| `analytics-tracking`    | Set up or audit analytics                  |
| `brainstorming`         | Explore ideas before building              |

Project skills (`.claude/skills/`): `blog-article`, `bilingual-blog-post`, `job-hunt`, `resume-build`.

Styling is UnoCSS, not Tailwind: don't use Tailwind/shadcn-specific skills here.

---

## MCPs Configured

| MCP          | Purpose                                                 |
| ------------ | ------------------------------------------------------- |
| `playwright` | Browser automation (scraping, testing, web interaction) |

---

## Code Quality

### Common Scripts

```bash
# Development
npm run dev          # Astro dev server
npm run preview      # Preview production build

# Building
npm run build        # Production build
npm run astro check # Type-check Astro files

# Linting & Formatting
npm run check        # format:check + lint + type-check
npm run fix          # format + lint:fix + type-check
npm run lint         # ESLint
npm run lint:fix     # ESLint with auto-fix
npm run format       # Prettier write
npm run format:check # Prettier check

# Resume / LinkedIn
npm run build:resume       # Build CV from default.json (add `short` via node for the one-page resume)
npm run build:linkedin     # Generate LinkedIn banners

# Versioning (see "Versioning & Releases")
npm run version:bump -- minor  # bump site + API versions (patch|minor|major|X.Y.Z)
npm run version:check          # versions agree and CHANGELOG.md has the entry
```

### CI

Every pull request to `master` runs `.github/workflows/ci.yml`: `npm run check`, the API profile sync check,
`npm run build`, an API type-check, and Lighthouse CI. Lighthouse budgets live in `.lighthouserc.json`:
blog posts must score 100 on Performance (median of 3 runs) and 100 on SEO and Best Practices, with
size limits on scripts (100KB), total transfer (250KB) and third-party code (50KB).

### Commit Style: Conventional Commits

```
feat: add new blog section
fix: resolve navigation issue
docs: update README
refactor: restructure components
style: format code
test: add tests for component
chore: update dependencies
```

---

## Versioning & Releases

One [SemVer](https://semver.org/) version for the whole repository (site and `api/`), kept in
`package.json`, `api/package.json` and both lockfiles. Work happens on `master` only, and **every
commit is a release**: it bumps the version, adds a `CHANGELOG.md` entry and gets a `vX.Y.Z` tag.

**Trigger:** "commit", "give me a commit message", "release", "version".

**Steps (the agent does 1–4, the user commits and pushes):**

1. Review everything that will be committed (`git status`, `git diff`): one commit holds all of it.
2. Pick the bump from the changes, using the highest that applies:
   - **major**: a breaking change for visitors or API clients (removed or renamed API endpoint or
     request field, changed URL structure without redirects). Mark the commit `type!:` and add a
     `BREAKING CHANGE:` footer.
   - **minor**: any `feat` (new page, section, component, endpoint, article).
   - **patch**: everything else (`fix`, `perf`, `refactor`, `style`, `docs`, `chore`, `ci`, `build`).
3. Bump: `npm run version:bump -- <patch|minor|major>` (updates all four files, prints the version).
4. Add a `## [X.Y.Z] - YYYY-MM-DD` entry at the top of `CHANGELOG.md` with Added / Changed / Fixed /
   Removed / Security subsections (only those that apply), written for a reader of the site, plus
   the compare link at the bottom. Then `npm run version:check` must pass.
5. Hand over one Conventional Commit message (type from step 2, summary line ≤ 72 chars, body as
   bullets) and the commands:

   ```bash
   git add -A && git commit -F <message-file>
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push origin master --follow-tags
   ```

Never push, and never move or delete an existing tag. CI runs `npm run version:check`.

---

## Design Guidelines

### Styling

- **UnoCSS** with `preset-wind4` - Tailwind-compatible utility classes
- Prefer utility classes over custom CSS
- Use CSS variables for theming (dark/light mode)

### Dark/Light Mode

```css
:root {
  --color-bg: #ffffff;
  --color-text: #1a1a1a;
}

[data-theme='dark'] {
  --color-bg: #1a1a1a;
  --color-text: #ffffff;
}
```

### Component Patterns

- Preact + TypeScript, written against the React API: import hooks and event types from
  `preact/compat` (not `react`, which isn't installed). Use `e.currentTarget` in handlers.
- Functional components with hooks
- Props interface for type safety
- Translations in hydrated components (`client:*`): take a `t: Messages<'section' | ...>` prop,
  passed from the Astro page as `pickMessages(locale, ['section'])`. Never import values from
  `src/utils/i18n.ts` in them (that ships both dictionaries); use `src/utils/locale.ts` for path
  helpers. Server-only components may call `getTranslation(locale)`.
- Accessibility: semantic HTML, ARIA labels, keyboard navigation

### Agent Skills to Follow

When building UI, respect these skills:

- `web-design-guidelines` - Accessibility & best practices
- `frontend-design` - Distinctive, production-grade UI

Don't use Tailwind/shadcn or Next.js-specific skills here: styling is UnoCSS and the site is Astro with Preact islands.

---
