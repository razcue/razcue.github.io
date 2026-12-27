---
status: done
---

# Make the contact form easier to use and measure what visitors do

Assumed business rules: none

- [x] Contact form: autocomplete, 16px fields, visible borders, errors that stay until the next edit
  - evidence: browser runs at 360, 390 and 1280px, EN and ES: a failed send still shows its message after 5.5s and clears on edit; a successful send shows the confirmation; the section fits one screen
- [x] Opt-in Umami analytics: page views, resume-download, project-click, chat-message, contact-sent
  - evidence: with a stubbed Umami script, all four custom events fire (chat-message carries no text); without PUBLIC_UMAMI_WEBSITE_ID the built page has no Umami script.
