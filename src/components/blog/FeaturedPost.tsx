import type { Messages } from '../../utils/i18n';
import type { Locale } from '../../utils/locale';
import {
  blogPath,
  formatPostDate,
  heroSizes,
  heroSrcSet,
  postPath,
  type PostSummary,
} from './types';

interface Props {
  post: PostSummary;
  locale: Locale;
  t: Messages<'blog'>;
}

export default function FeaturedPost({ post, locale, t }: Props) {
  const { slug, title, description, pubDate, heroImage, tags, readingTime } =
    post;
  const postUrl = postPath(locale, slug);

  return (
    <article className="relative overflow-hidden rounded-lg bg-surface border border-surface">
      <div className="flex flex-col lg:flex-row items-center">
        {/* Image Section - Maintains 1200:630 aspect ratio */}
        {heroImage && (
          <a
            href={postUrl}
            className="block w-full lg:w-1/2 flex-shrink-0 lg:ml-4"
          >
            <img
              src={heroImage}
              srcSet={heroSrcSet(heroImage)}
              sizes={heroSizes.featured}
              width={1200}
              height={630}
              fetchPriority="high"
              alt={title}
              className="w-full h-auto aspect-[1200/630] object-cover"
            />
          </a>
        )}

        {/* Content Section - Matches image height on desktop */}
        <div className="p-6 lg:p-8 flex flex-col justify-center lg:w-1/2">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-3 py-1 bg-accent/10 text-accent text-xs font-medium rounded-full">
              {t.blog.featured}
            </span>
            <time className="text-sm text-text-secondary" dateTime={pubDate}>
              {formatPostDate(locale, pubDate, 'long')}
            </time>
          </div>

          <a href={postUrl}>
            <h2 className="text-3xl lg:text-4xl font-bold text-text hover:text-accent transition-colors mb-4">
              {title}
            </h2>
          </a>

          <p className="text-lg text-text-secondary mb-6">{description}</p>

          <div className="flex flex-wrap gap-2 mb-6">
            {tags.map((tag) => (
              <a
                key={tag}
                href={`${blogPath(locale)}?tag=${tag}`}
                className="text-sm px-3 py-1 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors"
              >
                #{tag}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <a
              href={postUrl}
              className="px-6 py-3 bg-accent text-surface font-medium rounded-lg hover:bg-accent/90 transition-colors"
            >
              {t.blog.readArticle}
            </a>
            <span className="text-sm text-text-secondary">
              <span className="i-tabler-clock w-4 h-4" aria-hidden="true" />{' '}
              {readingTime} {t.blog.minRead}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
