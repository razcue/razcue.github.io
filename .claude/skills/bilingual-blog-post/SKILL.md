---
name: bilingual-blog-post
description: 'Create, rewrite or review a blog post on razcue.github.io. Use for any change under src/content/blog/ or blog-related components, images and sitemap entries. Enforces the EN/ES pairing, frontmatter, sitemap and sourcing conventions. For a brand-new article, start with the blog-article skill, which plans the post and then follows these conventions.'
---

# Bilingual Blog Post

Every post on this site exists in English and Spanish. Readers switch language by adding or removing `/es` in the URL, so both versions must stay in lockstep.

## File layout

| What               | Where                                                                            |
| ------------------ | -------------------------------------------------------------------------------- |
| English post       | `src/content/blog/en/<slug>.mdx`                                                 |
| Spanish post       | `src/content/blog/es/<slug>.mdx`                                                 |
| Hero image         | `public/blog-images/<slug>-hero.webp`                                            |
| OG image           | `public/blog-images/<slug>-og.svg` (source) and `<slug>-og.png` (social preview) |
| Interactive pieces | `src/components/<Name>.tsx`                                                      |

- **The slug is English and identical in both locales.** Never translate the filename (`ai-bubble-debate-2026.mdx` in both `en/` and `es/`, not `la-burbuja-de-ia-2026.mdx`).
- Routes: `/blog/<slug>/` and `/es/blog/<slug>/`.

## Workflow

1. **Research first.** For opinion or analysis posts, gather sources for both sides before you write.
2. **Write the English post first** and build it. Wait for the author's feedback.
3. **Write the Spanish post only after the English one is approved.**
4. **Images.** Write the OG image as an SVG (1200x630 viewBox, site gradients, title and key points). Then render it to the hero WebP and the social-preview PNG (social platforms don't show SVG; the post page uses `<slug>-og.png` for `og:image` and falls back to the hero image if it's missing):
   ```bash
   node -e "const s=require('sharp'),b=require('fs').readFileSync('public/blog-images/<slug>-og.svg');s(b).resize(1200,630).webp({quality:90}).toFile('public/blog-images/<slug>-hero.webp');s(b).resize(1200,630).png({compressionLevel:9}).toFile('public/blog-images/<slug>-og.png')"
   ```
   If the title changes, update the text in the SVG and render both again.
5. **Final checks** (see below). The sitemap and llms.txt update themselves.

## Frontmatter

Copy the shape from an existing post (`src/content.config.ts` is the schema):

```yaml
title: '...'               # shown as the H1; safe to rename (comments are keyed by slug)
seoTitle: '...'            # optional: shorter <title> when title is over ~60 chars
description: '...'         # 120–160 chars: it's the search snippet
pubDate: YYYY-MM-DD        # the real publish date, same in both locales
heroImage: '/blog-images/<slug>-hero.webp'   # must match a real file in public/
tags: [...]                # English tags in en/, Spanish tags in es/; reuse tags of
                           # earlier posts: shared tags decide "Keep reading"
draft: false
featured: false
readingTime: N
locale: 'en' | 'es'
```

Check that `heroImage` points to a file that exists: `ls public/blog-images/`.

## Post page

Both locales render through `src/layouts/BlogPostLayout.astro`; the `[slug].astro` pages only select entries. UI strings come from `blog.*` in `src/i18n/{en,es}.ts`, so add new labels there, never inline. Comments (Giscus) use one thread per slug (`data-mapping="specific"`, strict), shared by the EN and ES versions, so never rename a slug once published.

## Components

- Shared components take a `locale?: 'en' | 'es'` prop and keep both languages' strings inside the component. Use them as `<Component locale="es" />` in the Spanish post.
- Style with the existing UnoCSS tokens (`bg-surface`, `border-border`, `text-text-primary`, `text-text-secondary`). There is no Tailwind config or shadcn/ui in this project.
- Delete a component when no post uses it any more.

## Sitemap and llms.txt

Both are generated at build time from the blog collection (`src/pages/sitemap.xml.ts`, `src/pages/llms.txt.ts`), so a new post appears in them automatically with its `hreflang` pair and `lastmod` (`updatedDate`, else `pubDate`). Don't create `public/sitemap.xml`: it would conflict with the generated one. Add a page to `staticPaths` in `sitemap.xml.ts` only when you add a new non-blog page.

## Writing

- **Spanish is a full rewrite, not a word-for-word translation.** Keep it natural, and use one variant (Spain or Latin American) consistently.
- **Statements the author believes are not "questions".** Don't frame established facts as open debate (e.g. "the technology is real" is not something in doubt).
- **Sourcing:** hedge figures that come from one source or a leak ("reportedly", "según los reportes"). Leave out claims you can only find on a single blog.
- **Personal experience:** don't invent first-person claims. Flag any "I use…/I've seen…" line for the author to confirm.
- **Resources section:** a plain list of links, `- [Title](url)`, with no description after the link.
- Date-sensitive topics: make sure the framing matches the publish date. A forecast must not read as a forecast once its period has passed.

## Before finishing

1. Both files exist with the same slug, and their frontmatter matches (dates, image, readingTime).
2. `npm run build` passes, and the output shows both `/blog/<slug>/index.html` and `/es/blog/<slug>/index.html`. `grep <slug> dist/sitemap.xml dist/llms.txt` finds the post.
3. `grep` the built HTML for the hero image filename and a string from each component, to confirm they render.
4. Report to the author any claims that still need fact-checking.
