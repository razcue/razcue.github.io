import { useEffect, useMemo, useState, type MouseEvent } from 'preact/compat';
import type { Messages } from '../../utils/i18n';
import type { Locale } from '../../utils/locale';
import BlogCard from './BlogCard';
import FeaturedPost from './FeaturedPost';
import SortControl from './SortControl';
import TagFilter from './TagFilter';
import {
  blogPath,
  type PostSummary,
  type SortBy,
  type SortDirection,
} from './types';

interface Props {
  posts: PostSummary[];
  tags: string[];
  locale: Locale;
  t: Messages<'blog'>;
}

interface ViewState {
  tag: string | null;
  sortBy: SortBy;
  sortDirection: SortDirection;
}

const DEFAULT_VIEW: ViewState = {
  tag: null,
  sortBy: 'date',
  sortDirection: 'desc',
};

const defaultDirection = (sortBy: SortBy): SortDirection =>
  sortBy === 'readingTime' ? 'asc' : 'desc';

function viewFromSearch(search: string, tags: string[]): ViewState {
  const params = new URLSearchParams(search);
  const tag = params.get('tag');
  const sortBy: SortBy =
    params.get('sort') === 'readingTime' ? 'readingTime' : 'date';
  const dir = params.get('dir');
  return {
    tag: tag && tags.includes(tag) ? tag : null,
    sortBy,
    sortDirection:
      dir === 'asc' || dir === 'desc' ? dir : defaultDirection(sortBy),
  };
}

function searchFromView({ tag, sortBy, sortDirection }: ViewState): string {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (sortBy !== 'date' || sortDirection !== 'desc') {
    params.set('sort', sortBy);
    params.set('dir', sortDirection);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

// The blog index is a static page, so tag filtering and sorting happen here,
// in the browser. The view is kept in the URL (?tag=, ?sort=, ?dir=) so it can
// be shared, and Back/Forward move between views.
export default function BlogIndex({ posts, tags, locale, t }: Props) {
  // The server renders the default view; the URL is applied after hydration
  const [view, setView] = useState<ViewState>(DEFAULT_VIEW);

  useEffect(() => {
    const syncFromUrl = () =>
      setView(viewFromSearch(window.location.search, tags));
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [tags]);

  const applyView = (next: ViewState) => {
    setView(next);
    const url = `${blogPath(locale)}${searchFromView(next)}`;
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState(null, '', url);
    }
  };

  // Tag links anywhere in the index (filter bar or cards) filter in place.
  // Modified clicks (new tab, etc.) keep the browser's default behavior.
  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement).closest('a');
    if (!link || link.target) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname !== blogPath(locale)) return;
    e.preventDefault();
    applyView(viewFromSearch(url.search, tags));
  };

  const handleSortChange = (sortBy: SortBy) => {
    const sortDirection =
      sortBy === view.sortBy
        ? view.sortDirection === 'asc'
          ? 'desc'
          : 'asc'
        : defaultDirection(sortBy);
    applyView({ ...view, sortBy, sortDirection });
  };

  const { featured, gridPosts } = useMemo(() => {
    const factor = view.sortDirection === 'asc' ? 1 : -1;
    const sorted = [...posts].sort((a, b) =>
      view.sortBy === 'readingTime'
        ? factor * (a.readingTime - b.readingTime)
        : factor * (Date.parse(a.pubDate) - Date.parse(b.pubDate))
    );
    const filtered = view.tag
      ? sorted.filter((post) => post.tags.includes(view.tag as string))
      : sorted;
    // The featured post gets its own block on the unfiltered view
    const featuredPost = view.tag ? undefined : posts.find((p) => p.featured);
    return {
      featured: featuredPost,
      gridPosts: filtered.filter((post) => post !== featuredPost),
    };
  }, [posts, view]);

  const count = gridPosts.length + (featured ? 1 : 0);
  const resultsTemplate = view.tag
    ? count === 1
      ? t.blog.resultsOneTag
      : t.blog.resultsTag
    : count === 1
      ? t.blog.resultsOne
      : t.blog.resultsAll;
  const resultsText = resultsTemplate
    .replace('{count}', String(count))
    .replace('{tag}', view.tag ?? '');

  return (
    <div onClick={handleClick}>
      {featured && (
        <div className="mb-16">
          <FeaturedPost post={featured} locale={locale} t={t} />
        </div>
      )}

      <TagFilter
        tags={tags}
        locale={locale}
        t={t}
        selectedTag={view.tag}
        sortBy={view.sortBy}
        sortDirection={view.sortDirection}
      />

      <SortControl
        t={t}
        sortBy={view.sortBy}
        sortDirection={view.sortDirection}
        onSortChange={handleSortChange}
      />

      <p className="sr-only" role="status" aria-live="polite">
        {resultsText}
      </p>

      {gridPosts.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {gridPosts.map((post) => (
            <BlogCard key={post.slug} post={post} locale={locale} t={t} />
          ))}
        </div>
      )}

      {count === 0 && (
        <div className="text-center py-16">
          <p className="text-text-secondary text-lg">{t.blog.noPostsYet}</p>
        </div>
      )}
    </div>
  );
}
