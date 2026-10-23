import { getTranslation, type Locale } from '../../utils/i18n';
import { blogPath, formatPostDate, postPath, type PostSummary } from './types';

interface Props {
  post: PostSummary;
  locale: Locale;
}

export default function BlogCard({ post, locale }: Props) {
  const { slug, title, description, pubDate, heroImage, tags, readingTime } =
    post;
  const { liveUrl, githubUrl } = post;
  const t = getTranslation(locale);
  const postUrl = postPath(locale, slug);

  return (
    <article className="flex flex-col bg-surface rounded-lg border border-surface hover:border-accent/30 transition-all overflow-hidden h-full">
      {heroImage && (
        <a href={postUrl} className="block">
          <img
            src={heroImage}
            alt={title}
            className="w-full h-auto aspect-[1200/630] object-cover"
          />
        </a>
      )}
      <div className="p-6 flex flex-col flex-1">
        <a href={postUrl}>
          <h3 className="text-xl font-bold text-text hover:text-accent transition-colors mb-2">
            {title}
          </h3>
        </a>
        <p className="text-text-secondary mb-4 flex-1">{description}</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {tags.slice(0, 3).map((tag) => (
            <a
              key={tag}
              href={`${blogPath(locale)}?tag=${tag}`}
              className="text-xs px-2 py-1 bg-accent/10 text-accent rounded hover:bg-accent/20 transition-colors"
            >
              #{tag}
            </a>
          ))}
        </div>
        <div className="flex items-center justify-between text-sm text-text-secondary pt-4 border-t border-surface">
          <time dateTime={pubDate}>
            📅 {formatPostDate(locale, pubDate, 'short')}
          </time>
          <span>
            ⏱️ {readingTime} {t.blog.minRead}
          </span>
        </div>
        {(liveUrl || githubUrl) && (
          <div className="flex gap-2 mt-4">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-xs text-center px-3 py-2 bg-accent/10 text-accent rounded hover:bg-accent/20 transition-colors"
              >
                🌐 {t.blog.liveDemo}
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-xs text-center px-3 py-2 bg-surface border border-accent/20 text-accent rounded hover:bg-accent/10 transition-colors"
              >
                💻 {t.blog.viewCode}
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
