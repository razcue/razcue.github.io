---
name: blog-article
description: 'Plan and write a new blog article for razcue.github.io, from idea to published EN/ES pair. Starts with a click-option brainstorming session (proposes article ideas, angles, titles and outlines), then researches, writes, builds and previews. Use for "write a blog post", "new article", "blog ideas", "what should I write about", or any request to create an article.'
---

# Blog Article

The entry point for a new article. This skill covers **planning and writing**. The file conventions (EN/ES pairing, frontmatter, sitemap, images, sourcing rules) live in the `bilingual-blog-post` skill: read `.claude/skills/bilingual-blog-post/SKILL.md` before you write any file, and follow it.

## Principles

- **You lead.** Don't ask the author to come up with the content. Propose ideas, angles, titles, outlines and visuals yourself, mark one as recommended and explain why in a line. The author's job is to pick, veto or redirect.
- **Click options, not open questions.** Every question goes through `AskUserQuestion`: 1–4 questions per call, 2–4 options each, header of 12 characters or less, recommended option first with "(Recommended)" in its label. The author can always type "Other". Use `preview` to compare titles, outlines or intros side by side. Ask a plain-text question only when the answer can't be options (e.g. "paste the link to the talk").
- **Batch related questions** into one call. Don't ask what you can find out yourself (stack, past posts, the author's profile, today's date).
- **No writing until the brief is locked.** Brainstorming ends when every item in the brief (below) has an answer and the author approves it.

## Phase 0: Gather context (silent, before the first question)

1. List existing posts: `ls src/content/blog/en/` and read their frontmatter (title, tags, pubDate, featured). Note which tags exist and what has been covered.
2. Read the author's profile: `resume-build/KNOWLEDGE_BASE.md` (experience, stack, domains). Articles should come from things the author actually knows or does.
3. Note today's date. If the topic is news-driven, run a quick `WebSearch` for what's current in the candidate topics so the ideas are fresh, not from memory.
4. Check `references/site-backlog.md` in this skill folder. If a blocking item is still open (e.g. drafts getting a public URL), mention it once during brainstorming and offer to fix it alongside the article.

## Phase 1: Brainstorm (click options until the brief is set)

Run these rounds in order. Skip a round when the author's request already answers it. After each round, adapt the next options to the answers so far.

**Round 1 — Topic.** If the author gave no topic, propose 3–4 concrete article ideas as options (not categories). Good ideas:

- come from the author's experience (a project from the knowledge base, a migration, a tool they use daily, a hiring/remote-work lesson);
- follow up an existing post (the AI-bubble post promises a revisit after the Anthropic IPO);
- fill a gap in the tag mix (the blog has one tech post and one analysis post);
- are timely (something that happened in the last weeks in web dev or AI).

Each option: a working title as the label, one line on the angle and why it would do well as the description. If the author did give a topic, use this round to pick the **angle** instead (e.g. tutorial vs. opinion vs. "what I learned" vs. comparison).

**Round 2 — Shape.** One call with up to four questions:

- _Format_: deep-dive analysis, hands-on tutorial, opinion/take, case study, timeline/recap, comparison.
- _Reader_: developers, hiring managers/recruiters, general tech readers.
- _Length_: short (4–5 min), standard (7–9 min), long (10–12 min).
- _Visual_: propose a specific interactive component or chart for this topic (e.g. "a timeline like BubbleTimeline", "a before/after bundle-size bar chart", "a decision table"), or none. Load the `dataviz` skill if a chart is chosen.

**Round 3 — Title and hook.** Propose 3–4 titles, each with the matching 1–2 sentence opening in the `preview`. Recommend one. Titles: specific, ideally 60 characters or less (search results cut the rest; the name suffix is added only when it fits), no clickbait, no "Ultimate Guide". If the best title is longer, also propose a `seoTitle`.

**Round 4 — Outline.** Propose 2–3 outlines (H2 list + one line per section) as previews. Every outline keeps the house structure: hook intro → body sections → comparison/criteria table → "My Take" or "The Bottom Line" → Resources → Follow Up.

**Round 5 — Author input.** Ask, as options, which personal elements to include so nothing first-person gets invented: e.g. "I use this daily", "I migrated a project to it", "No personal claims, keep it analytical". Ask for the author's actual stance on opinion pieces (options: the main positions on the debate).

**Lock the brief.** Show the brief as a short block and ask one final question: "Start writing" (Recommended) / "Change something".

```
Brief
- Slug: <english-kebab-case>          - Format / reader / length
- Title + description (≤160 chars)     - Tags (reuse existing where possible)
- Outline (H2s)                        - Visual component (name + what it shows)
- Personal claims allowed              - Featured? (default false)
- Sources to research / must-cite
```

## Phase 2: Research

- For analysis or news posts, gather sources for **both sides** with `WebSearch`/`WebFetch`; prefer primary sources and major outlets. Note dates on every figure.
- For tutorials, verify APIs against current docs (e.g. Astro 6 removed `ViewTransitions` in favor of `ClientRouter`). Run code samples where you can.
- Keep a list of claims that rest on a single source; they get hedged or cut, per `bilingual-blog-post`.

## Phase 3: Write the English post

Follow `bilingual-blog-post` for files, frontmatter, images and sitemap. On top of that:

- **Intro**: 2–3 short paragraphs, no "In this article we will…". State the tension or the payoff.
- **Rhythm**: H2 every ~300 words, `---` between major sections, short paragraphs, bold for the key number or claim in a paragraph (not whole sentences).
- **Callouts** for the one idea per section a skimmer must catch:
  ```mdx
  <div className="my-6 p-4 bg-accent/10 border-l-4 border-accent rounded-r-lg">
    <p className="text-text-primary">
      <strong>Label:</strong> point
    </p>
  </div>
  ```
  Use `green-500` / `red-500` instead of `accent` for pro/con pairs.
- **Table**: one comparison or criteria table near the end that sums up the post.
- **Ending**: the author's take, then a question to the reader (comments are Giscus, so ask something answerable).
- **Components**: Preact (React API via `preact/compat`) + TypeScript in `src/components/`, `locale` prop with both languages' strings inside, UnoCSS tokens, static by default (add `client:visible` only when it needs interactivity). Follow `BubbleTimeline.tsx` as the pattern.
- **readingTime**: compute it, don't guess: `wc -w` on the MDX body ÷ 220, rounded up.
- **OG image**: SVG at 1200×630 in the site's dark palette, title + 2–3 key points + "Rayko Azcue". Render the hero WebP and the `-og.png` social preview as described in `bilingual-blog-post`.

## Phase 4: Build, preview, review

1. `npm run build`, then the checks in `bilingual-blog-post` ("Before finishing").
2. Preview with `npm run dev` (or `npm run preview`) and look at the post in the browser in both themes and at mobile width.
3. Report to the author: what was written, the claims flagged for fact-checking, the personal lines to confirm. Then ask with options: "Approve EN, write ES" (Recommended) / "Revise" (with likely revisions as options: tone, length, a section, the title).

## Phase 5: Spanish version

Only after the English post is approved. Same slug, full rewrite (not a literal translation), same components with `locale="es"`. Build and check again (the sitemap and llms.txt pick it up automatically).

Never commit or push unless the author asks.
