import { getTranslation, type Locale } from '../../utils/i18n';
import type { SortBy, SortDirection } from './types';

interface Props {
  locale: Locale;
  sortBy: SortBy;
  sortDirection: SortDirection;
  onSortChange: (sortBy: SortBy) => void;
}

export default function SortControl({
  locale,
  sortBy,
  sortDirection,
  onSortChange,
}: Props) {
  const t = getTranslation(locale);
  const options: { value: SortBy; label: string }[] = [
    { value: 'date', label: t.blog.sortDate },
    { value: 'readingTime', label: t.blog.sortReadingTime },
  ];

  return (
    <div className="flex items-center gap-3 mb-6">
      <span id="sort-label" className="text-sm text-text-secondary">
        {t.blog.sortBy}
      </span>
      <div role="group" aria-labelledby="sort-label" className="flex gap-2">
        {options.map(({ value, label }) => {
          const active = sortBy === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onSortChange(value)}
              aria-pressed={active}
              className={`flex items-center px-3 py-1 text-sm rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-accent text-surface font-medium'
                  : 'bg-surface text-text-secondary hover:bg-accent/20 hover:text-accent'
              }`}
            >
              {label}
              {active && (
                <>
                  <i
                    aria-hidden="true"
                    className={`ml-1 w-4 h-4 ${sortDirection === 'asc' ? 'i-tabler-arrow-up' : 'i-tabler-arrow-down'}`}
                  />
                  <span className="sr-only">
                    {' '}
                    (
                    {sortDirection === 'asc'
                      ? t.blog.sortAscending
                      : t.blog.sortDescending}
                    )
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
