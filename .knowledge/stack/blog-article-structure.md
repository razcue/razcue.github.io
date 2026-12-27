---
name: blog-article-structure
title: Blog article MDX skeleton
type: reference
status: active
tags: [blog, mdx]
summary: MDX skeleton every blog article follows (intro, sections, criteria table, resources, follow-up) and the image names it needs.
---

Conventions and checks live in the `bilingual-blog-post` skill; this is only the skeleton.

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

Images in `public/blog-images/`: `{slug}-og.svg` (source), `{slug}-og.png` (social preview) and
`{slug}-hero.webp`.
