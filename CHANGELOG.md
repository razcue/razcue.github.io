# Changelog

All notable changes to this project (the site and its `api/`) are documented
here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/): one version for
the whole repository. The release process is described in `AGENTS.md`
("Versioning & Releases").

## [1.1.0] - 2026-11-12

### Added

- `GET /api/streak`: the homepage GitHub streak card served through Vercel's
  CDN with `stale-while-revalidate` and `stale-if-error`, falling back to the
  Heroku service in the browser if the API is unreachable.
- Responsive image variants (640/960px heroes, 96/192px avatar) generated
  before every build by `scripts/responsive-images.mjs`, with `srcset` and
  per-layout `sizes`.
- Versioning: `CHANGELOG.md`, `scripts/version.mjs` (`npm run version:bump`,
  `npm run version:check`) and the release process in `AGENTS.md`.

### Changed

- Islands run on Preact (`preact/compat`) instead of React: about 60KB less
  JavaScript per page. zustand is replaced by a small store on
  `useSyncExternalStore`.
- Islands receive only the current locale's strings as a `t` prop
  (`pickMessages`); the dictionaries no longer ship to the browser
  (about 10KB gzip less per page).
- Chat dialog rebuilt as a single accessible dialog: focus moves in on open and
  back on close, Tab stays inside, Escape, backdrop and outside clicks close
  it, replies are announced, the input stays usable while a reply loads, and
  the conversation survives closing.
- Comments (giscus) load only when the reader nears them and follow the site
  theme.
- UI emoji replaced with Tabler icons; code blocks use the
  `github-dark-default` Shiki theme.

### Fixed

- Home layout shift from the unsized GitHub streak image.
- Resume button: 24px tap target, translated label, the menu no longer closes
  on click after hover opened it, and its hover animation no longer re-runs
  layout every frame.
- Contrast of the timeline mood labels, code comments and the Reddit share
  button; heading order in the timeline; the language toggle's accessible name
  and its EN/ES flip after hydration.

### Removed

- The `/lab` "Coming Soon" pages (EN and ES).
- Unused Google Fonts preconnects.

## [1.0.0] - 2026-10-23

First versioned release: the portfolio as deployed at the time.

- Astro 6 site in English and Spanish with dark/light themes, homepage
  sections (about, experience, availability, contact) and an MDX blog with
  RSS, sitemap and `llms.txt`.
- Serverless API on Vercel: contact form, AI chat and Alexa skill endpoints.
- CI on every pull request: format, lint, type-check, build and Lighthouse
  budgets.

[1.1.0]: https://github.com/razcue/razcue.github.io/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/razcue/razcue.github.io/releases/tag/v1.0.0
