import type { Messages } from '../../utils/i18n';
import type { Locale } from '../../utils/locale';
import { blogPath, type SortBy, type SortDirection } from './types';

interface Props {
  tags: string[];
  locale: Locale;
  t: Messages<'blog'>;
  selectedTag: string | null;
  sortBy: SortBy;
  sortDirection: SortDirection;
}

// Tag links are real URLs (so they can be shared or opened in a new tab);
// BlogIndex intercepts plain clicks and filters without reloading.
export default function TagFilter({
  tags,
  locale,
  t,
  selectedTag,
  sortBy,
  sortDirection,
}: Props) {
  const buildTagUrl = (tag: string | null) => {
    const params = new URLSearchParams();
    if (tag) params.set('tag', tag);
    if (sortBy !== 'date' || sortDirection !== 'desc') {
      params.set('sort', sortBy);
      params.set('dir', sortDirection);
    }
    const query = params.toString();
    return query ? `${blogPath(locale)}?${query}` : blogPath(locale);
  };

  const linkClass = (active: boolean) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-accent text-surface'
        : 'bg-surface text-text-secondary hover:bg-accent/20 hover:text-accent'
    }`;

  return (
    <div className="mb-8">
      <h2
        id="tag-filter-heading"
        className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4"
      >
        {t.blog.filterByTag}
      </h2>
      <ul aria-labelledby="tag-filter-heading" className="flex flex-wrap gap-2">
        <li>
          <a
            href={buildTagUrl(null)}
            aria-current={!selectedTag ? 'true' : undefined}
            className={`block ${linkClass(!selectedTag)}`}
          >
            {t.blog.allPosts}
          </a>
        </li>
        {tags.map((tag) => (
          <li key={tag}>
            <a
              href={buildTagUrl(tag)}
              aria-current={selectedTag === tag ? 'true' : undefined}
              className={`block ${linkClass(selectedTag === tag)}`}
            >
              #{tag}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
