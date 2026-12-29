---
name: social-posts
description: 'Plan, write and generate social network posts for Rayko (Instagram, Bluesky, dev.to, WhatsApp): ideas, texts in English and Spanish, images from the four templates, a caption per network, and the content calendar. Use for "make this week''s posts", "social post", "Instagram carousel", "caption", "announce the article", "what should I post", or after an article or release is published. Never publishes.'
---

# Social Posts

From an idea to images and captions that are ready to publish. **You prepare, the author publishes.** Never post, reply, follow or sign in on their behalf.

The file format, templates and sizes are in `social/README.md`: read it before you write a post file. A new article comes first from the `blog-article` skill.

## Principles

- **You lead.** Propose concrete posts, recommend one and say why in a line. The author picks or redirects.
- **Ask in the message, not in a dialog**, and at most two questions at a time.
- **True and checkable.** Every figure and claim comes from the site, an article, the changelog or `resume-build/KNOWLEDGE_BASE.md`. Don't invent results, clients, quotes or experiences. Two results in the same project don't prove that one caused the other.
- **Private stays private.** `social/` is public: no client names, unless the author approves that one, and no private projects or plans.

## Audiences

| Network   | Who reads it               | Language                    | What works                                 |
| --------- | -------------------------- | --------------------------- | ------------------------------------------ |
| Instagram | Business owners            | Spanish first, one per post | Carousels with useful steps, results       |
| WhatsApp  | Contacts, local businesses | Spanish                     | A story image and one or two sentences     |
| Bluesky   | Developers                 | English                     | One lesson or number, a link, a real image |
| dev.to    | Developers                 | English                     | Full articles, a day or so after the site  |

Pace: two Bluesky posts and one Instagram post a week, an article every two weeks. Fewer good posts beat filling the calendar. X is on hold (the account was suspended at sign-up): make nothing for it unless the author says it is back.

## Voice

- Software engineer; reliability and conversions. A phrase the author likes: "boost conversions and meet your specific business objectives".
- Positive wording. No "with AI" as a selling point, no fear, no promises or guarantees.
- Plain words and short sentences. For business owners, say what they gain and leave out technical names ("time to show the main content", not "LCP").
- Spanish is written, not translated: neutral, with "tú".
- The first line has to work alone, because the apps cut the rest. Emojis: none on Bluesky, up to four on Instagram.

## Steps

1. **Look around** (no questions yet): `social/calendar.md`, `ls social/posts/`, the top entries of `CHANGELOG.md`, and the newest posts in `src/content/blog/en/`.
2. **Propose** what to post, in a short table: date, network, template, idea. Include what is already `ready`. Mix the kinds: useful tips, project news, results, lessons. Don't repeat a topic on the same network within a month. Wait for the author's choice, unless they already gave the idea.
3. **Write** `social/posts/<name>.yaml` from the closest example, with a caption for each network it goes to.
4. **Generate**: `npm run social -- <name>`. It fails when a text doesn't fit or a caption is too long: shorten the text, don't drop the check.
5. **Look at every image** you are going to hand over, and fix what reads badly at phone size.
6. **Hand over**, per post: the folder's full path, which images in which order, the caption in a code block, and the steps for that network (below). Name any claim the author should confirm.
7. **Update** `social/calendar.md`. Set `published` only when the author says so or you can see it on the public profile.

## Networks

- **Instagram:** links in captions can't be tapped. Put the link in the profile (Edit profile → Links) and write the short address in the caption (`razcue.github.io/blog`, `razcue.github.io/es/blog`). For a tappable link, publish the `story` image with a Link sticker. At most five hashtags, specific ones.
- **Bluesky:** 300 characters, up to four images, and links work. Give an alt text for every image. A link shows its own preview card, so attach images only when they say more than the card.
- **WhatsApp:** the `story` image as a status, with the full link.
- **dev.to:** adapt the article: remove the MDX imports and components, make the links absolute, and set the **canonical URL** to the article on the site. Up to four tags, letters and numbers only (`webdev`, `showdev`). Cover: 1000×420.

After an article is published, offer the set: Bluesky with its link, a carousel with its practical part, a story with a Link sticker, and the dev.to version.
