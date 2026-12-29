// Public profiles, shared by the page links, the structured data, llms.txt and
// the chat profile (scripts/sync-api-profile.mjs)
export const SOCIAL_URLS = {
  github: 'https://github.com/razcue',
  devto: 'https://dev.to/razcue',
  bluesky: 'https://bsky.app/profile/razcue.bsky.social',
  instagram: 'https://www.instagram.com/razcue.dev/',
} as const;

export type SocialNetwork = keyof typeof SOCIAL_URLS;
