import type { CollectionEntry } from 'astro:content';
import type { Locale } from '../../utils/i18n';

// The fields the blog index needs from each post. Passing this instead of the
// whole collection entry keeps post bodies out of the page's island props.
export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  heroImage?: string;
  tags: string[];
  readingTime: number;
  featured: boolean;
  liveUrl?: string;
  githubUrl?: string;
}

export type SortBy = 'date' | 'readingTime';
export type SortDirection = 'asc' | 'desc';

export function toPostSummary(post: CollectionEntry<'blog'>): PostSummary {
  const { data } = post;
  return {
    slug: post.id.replace(/^(en|es)\//, ''),
    title: data.title,
    description: data.description,
    pubDate: data.pubDate.toISOString(),
    heroImage: data.heroImage,
    tags: data.tags,
    readingTime: data.readingTime,
    featured: data.featured,
    liveUrl: data.liveUrl,
    githubUrl: data.githubUrl,
  };
}

export const blogPath = (locale: Locale) =>
  locale === 'es' ? '/es/blog/' : '/blog/';

export const postPath = (locale: Locale, slug: string) =>
  `${blogPath(locale)}${slug}/`;

// Dates are stored as UTC midnight: format in UTC so no timezone shows the day before
export const formatPostDate = (
  locale: Locale,
  iso: string,
  month: 'short' | 'long'
) =>
  new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month,
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));

// Hero images are 1200x630; scripts/responsive-images.mjs writes 640px and
// 960px variants next to each one before every build.
export const heroSrcSet = (heroImage: string) =>
  [640, 960]
    .map((w) => `${heroImage.replace(/\.webp$/, `-${w}.webp`)} ${w}w`)
    .concat(`${heroImage} 1200w`)
    .join(', ');

// Rendered widths, as `sizes`. Every page keeps a 3rem (lg: 5rem) fixed
// sidebar on the right; the rest is each layout's padding.
export const heroSizes = {
  // Blog post: as wide as the text (44rem), with px-6
  post: '(min-width: 800px) 704px, calc(100vw - 6rem)',
  // Blog index card: two columns from md, one column below
  card: '(min-width: 1280px) 540px, (min-width: 768px) calc(50vw - 5rem), calc(100vw - 4rem)',
  // Featured post: half the card from lg, full width below
  featured:
    '(min-width: 1280px) 540px, (min-width: 1024px) calc(50vw - 6rem), calc(100vw - 4rem)',
};
