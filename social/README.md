# Social posts

One text file per post, four templates, one command. The `social-posts` skill does the
whole job, from the idea to the captions, and keeps `calendar.md`.

```bash
npm run social -- five-website-checks   # or --all
```

The images and captions go to `.agent-kit/social/<post>/`, which stays out of git.
This folder is public: keep client names and private figures out of it.

## Write a post

Copy the closest example in `posts/` and change the texts. Put `*asterisks*` around the
words to highlight. Leave out `en:` or `es:` to make only one language. A text with a
colon followed by a space needs quotes: `'Two channels: email and WhatsApp'`.

| Template       | Use it for                  | Example                 | Texts                                                  |
| -------------- | --------------------------- | ----------------------- | ------------------------------------------------------ |
| `article`      | Announcing a blog article   | `website-is-up-article` | `title`, `text`, and `chat` or a screen                |
| `carousel`     | A list of tips, up to 8     | `five-website-checks`   | `title`, `text`, `steps` (`title`, `text`), `closing`  |
| `feature`      | Something new in a project  | `status-page`           | `title`, `text`, `points`, and a screen                |
| `before-after` | A result, with real numbers | `faster-online-shop`    | `title`, `text`, `metric`, `before`, `after`, `result` |

- **Captions:** under `caption:`, one text per network: `instagram` (up to 2,200
  characters), `bluesky` (300) or `whatsapp` (700). Each one is saved as a text file.
- **Label:** `tag` replaces the one in the corner.
- **Screens:** `phone:` and `desktop:`, at the top of the file, take an image in this
  repository (`public/projects/…`) or a web address, which is photographed live.
- **Sizes:** `sizes: [portrait]` makes only the ones you list.

| Size        | Pixels    | For                                     |
| ----------- | --------- | --------------------------------------- |
| `landscape` | 1200×630  | Bluesky, X, dev.to                      |
| `portrait`  | 1080×1350 | Instagram posts and carousels           |
| `story`     | 1080×1920 | Instagram stories and WhatsApp statuses |

Long texts shrink to fit. When one is still too long, the command names the image.
The images use the Ubuntu Sans font installed on the computer.
