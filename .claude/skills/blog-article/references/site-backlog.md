# Blog site backlog

Known gaps in the blog setup, last reviewed on 2026-10-23. Before brainstorming, check whether each item is still open, mention open **blocking** items to the author once, and offer to fix them with the article. Remove an item from this file when it's fixed.

## Blocking (hurts every post)

1. **Post pages score 94–96 on accessibility** (Lighthouse, 2026-10-23; the homepage and blog index are at 100). What's left is inside posts: code-block comments are 3.0:1 under the default Shiki theme (use light/dark Shiki themes), the Reddit share button is 3.4:1, and `BubbleTimeline` uses `-400` colors (1.5–2.8:1 in light mode) plus an `<h3>` before any `<h2>`. The Astro post quotes "Accessibility 83" as of 2026-10-23, so update it after fixing.

## Content

2. **Only two posts, one featured.** Fine for now; when a third tech post lands, consider which one to feature.

## Nice to have

3. **Hero `alt` is the title.** Add an optional `heroAlt` field to the schema in `src/content.config.ts`.
4. **Reading-time automation:** a remark plugin could compute `readingTime` so it never drifts from the text.
5. **Related posts / previous–next links** at the end of each post once there are 4+ posts.
6. **Astro 7 is available** (the site runs 6.4). It needs Vite 8, `@astrojs/mdx` 7+ and `@astrojs/react` 6+, and Node 22.23.4+ for the newest integration releases. After upgrading, check that Markdown tables still render: on 6.4 a mismatched `@astrojs/mdx` silently turned GFM off.
