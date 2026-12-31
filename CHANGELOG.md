# Changelog

All notable changes to this project (the site and its `api/`) are documented
here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/): one version for
the whole repository. The release process is described in `AGENTS.md`
("Versioning & Releases").

## [1.10.1] - 2026-12-30

### Fixed

- The chat names only agent-kit and Blue CSS when asked about open source projects.

### Removed

- Old, unfinished and discontinued projects: the chat and Alexa only talk about the current ones.

## [1.10.0] - 2026-12-30

### Added

- Blue CSS, my open source CSS framework without classes, in the projects, the resume, the chat
  and `llms.txt`.

### Changed

- The projects section fits three projects on one screen, and says why I build them: my small
  way of giving back to the developer community.
- The resume, in its one-page and full versions, matches the site: Software Engineer focused on
  full stack and product work, starting from the client's problem. It also adds my projects and
  daily tools, and the one-page version has a shorter list of skills.

### Removed

- The social posts calendar: posts are prepared on request, without dates.

## [1.9.2] - 2026-12-30

### Changed

- "Open To" lists current job titles, with Full Stack Engineer as the preferred one, describes
  the sectors I've worked in and how I approach a client's problem, and names my daily tools. The chat and
  `llms.txt` use the same titles.

## [1.9.1] - 2026-12-29

### Changed

- Blog articles start with the title, and the main image is smaller on large screens.

### Fixed

- The section, language, blog and email buttons on phones have a larger area to tap.
- Screen readers no longer announce the job title as a section heading, and know which
  section is open on phones.

## [1.9.0] - 2026-12-29

### Added

- Blog articles have a table of contents: beside the text on large screens, where it marks
  the section being read, and as a collapsible list on the rest.
- Two articles to read next at the end of each one: those with tags in common first, then
  the newest.

### Changed

- Blog text is easier to read on large screens: about 80 characters per line instead of 110,
  in a larger size. Code, tables and charts use more width than the text.
- Jumps inside a page have no scroll animation for visitors who prefer reduced motion.

### Fixed

- Lists in blog articles show their bullets and numbers.

## [1.8.2] - 2026-12-29

### Changed

- The site is built with Astro 7 and Vite 8. Building it needs Node 22.23.4 or later.
- The lists of roles and availability are more compact on small phones.

### Security

- Updated the site packages: known vulnerabilities went from 24 to 10, none of them
  critical. The ones left are in build tools and have no compatible fix yet.

## [1.8.1] - 2026-12-29

### Security

- The API has no packages with known vulnerabilities (there were 38). The email package is
  up to date, and the two Vercel packages it didn't need are gone.

## [1.8.0] - 2026-12-29

### Added

- AI chat: three starter questions, and a button that puts the conversation in the
  contact form, ready to review and send.
- Link to the Instagram profile, next to dev.to and Bluesky, and in the AI chat.

### Changed

- AI chat: emails, phone numbers and web addresses are short links that open or call.
- The second "About" paragraph also shows on phones tall enough for it.
- CI asks for an accessibility score of at least 95.

### Fixed

- The chat window stays inside the screen on laptops; its top could be cut off.
- Long web addresses no longer overflow the chat messages, and lists keep their lines.
- The resume button and its menu are two separate controls for keyboards and screen
  readers, and Escape closes the menu.
- Screen reader labels of the menus are in Spanish on the Spanish pages.
- The Blog link no longer has the icon of an external link.

### Security

- Updated the site and API packages with known vulnerabilities that had a compatible fix.
- The contact form shows what visitors write as plain text in the email, and limits the
  length and number of messages.

## [1.7.0] - 2026-12-29

### Added

- Links to the dev.to and Bluesky profiles: below the menu on desktop and next to the
  copyright line on phones, and in the structured data and `llms.txt`.
- The AI chat knows both profiles.
- Templates for social network posts (article, carousel, new feature, before and after):
  `npm run social` turns a text file into images and captions in English and Spanish, and the `social-posts` skill plans and
  writes them.

### Changed

- The desktop menu is more compact on laptops with little height, so its links stay in view.

## [1.6.0] - 2026-12-29

### Added

- Article "Your Website Is Up. Is It Working?" in English and Spanish: how the status
  page checks what visitors do, and a checklist for any business website.
- Articles can be shared on WhatsApp and X, or by copying their link.
- Status page: the blog comments are checked every hour.

### Removed

- The Dev.to share button.

## [1.5.2] - 2026-12-29

### Changed

- The main status monitor shares its 5-minute checks between two runs, because one
  run still went over the free plan's CPU limit. Every check keeps its frequency.

### Fixed

- The backup monitor runs every 30 minutes: an outside timer starts it, since GitHub
  skipped most of its scheduled runs.

## [1.5.1] - 2026-12-28

### Changed

- The main status monitor splits its checks between two runs, 2 minutes apart, to
  stay within the free plan's CPU limit. Every check keeps its frequency.

## [1.5.0] - 2026-12-28

### Added

- Status page: agent-kit's npm package and Claude Code plugin are checked, to
  know that both can be installed. npm joins its providers.

### Changed

- Status page: the portfolio shows one "Website" line for both languages and one
  "Contact form" line for the form and its email. Alerts name the part that failed.

## [1.4.0] - 2026-12-28

### Added

- Public [status page](https://status.razcue-dev.workers.dev) for the portfolio,
  agent-kit and T3Super: current state, 90 days of history and, for each
  project, the state of the providers it uses. A Cloudflare Worker runs the checks every 5 minutes.
- Backup status page at `/status/`, fed by a second monitor that runs on GitHub
  Actions every 30 minutes. Each monitor watches the other, and both send alerts
  by email and Telegram, also when a provider reports an outage.
- Direct checks of email delivery and of T3Super's game, online play and database.
- `GET /api/contact` tells the status page whether the form can send email.

## [1.3.0] - 2026-12-27

### Added

- Privacy-friendly analytics with Umami, without cookies: page views, resume
  downloads, project clicks, chat messages (never their text) and sent contact
  forms. Off unless `PUBLIC_UMAMI_WEBSITE_ID` is set.

### Changed

- The site presents Rayko as a software engineer focused on reliability,
  conversions and business objectives: page titles, descriptions, link preview
  image, structured data, `llms.txt` and the chat's profile.
- Contact form: visible field borders, autocomplete for name and email, and
  errors that stay until the form is edited.

### Fixed

- iOS no longer zooms in when a contact field is focused.
- Screen readers announce the result of sending the contact form.

## [1.2.1] - 2026-12-27

No visible changes to the site: this release is about how it is developed.

### Added

- [agent-kit](https://github.com/razcue/agent-kit) 0.18.1 for work with Claude
  Code: project profile (`agent-kit.json`), plugin, `.knowledge/` and `work/`.
  Git stays read-only for agents.
- Commit messages are checked with commitlint through a husky hook, installed by
  `npm install`.

### Changed

- `AGENTS.md` is shorter: the blog article template moved to `.knowledge/stack/`
  and the rest of that workflow lives in the blog skills. `CLAUDE.md` is now a
  file that imports it instead of a symlink.
- Scripts have summary and usage headers, indexed in `scripts/README.md`.

## [1.2.0] - 2026-12-27

### Added

- Projects section on the homepage (EN and ES) with agent-kit and T3Super, and
  its entry in the navigation. Screenshots contrast with the site theme and
  have a phone version.
- `GROQ_MODEL` (optional): the AI model the chat and the Alexa skill try first.
- The full name, Rayko Azcue Pérez, in the footer, structured data and
  `llms.txt`, which now also lists the projects.

### Changed

- The GitHub streak card is drawn by `GET /api/streak` from GitHub's public
  contributions page instead of a third-party service. If it can't load, the
  block is hidden.
- Every homepage section fits on one screen on phones; Experience and Open To
  are more compact on small ones.
- `POST /api/chat` answers 502 instead of 500 when the AI provider fails.

### Fixed

- AI chat and Alexa answers: Groq retired the model they used. They now run on
  `openai/gpt-oss-120b`, with `openai/gpt-oss-20b` as a fallback.
- Layout shift on the blog index while the featured image loads.
- `PUBLIC_API_URL` examples in the README, which pointed to `/api/contact`.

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

[1.10.1]: https://github.com/razcue/razcue.github.io/compare/v1.10.0...v1.10.1
[1.10.0]: https://github.com/razcue/razcue.github.io/compare/v1.9.2...v1.10.0
[1.9.2]: https://github.com/razcue/razcue.github.io/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/razcue/razcue.github.io/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/razcue/razcue.github.io/compare/v1.8.2...v1.9.0
[1.8.2]: https://github.com/razcue/razcue.github.io/compare/v1.8.1...v1.8.2
[1.8.1]: https://github.com/razcue/razcue.github.io/compare/v1.8.0...v1.8.1
[1.8.0]: https://github.com/razcue/razcue.github.io/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/razcue/razcue.github.io/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/razcue/razcue.github.io/compare/v1.5.2...v1.6.0
[1.5.2]: https://github.com/razcue/razcue.github.io/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/razcue/razcue.github.io/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/razcue/razcue.github.io/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/razcue/razcue.github.io/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/razcue/razcue.github.io/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/razcue/razcue.github.io/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/razcue/razcue.github.io/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/razcue/razcue.github.io/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/razcue/razcue.github.io/releases/tag/v1.0.0
