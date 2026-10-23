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
