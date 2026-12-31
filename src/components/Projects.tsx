import { getTranslation, type Locale } from '../utils/i18n';

interface ProjectsProps {
  locale: Locale;
}

interface ProjectItem {
  title: string;
  description: string;
  shortDescription?: string;
  technologies: string[];
  featured?: boolean;
  liveUrl?: string;
  liveLabel?: string;
  githubUrl?: string;
  /** Path prefix of {prefix}-{dark,light}-{desktop,mobile}.webp in public/ */
  screenshots?: string;
}

// The screenshot contrasts with the page: a light one on the dark theme and a
// dark one on the light theme. The hidden one is lazy, so it isn't downloaded.
function Screenshot({ prefix, alt }: { prefix: string; alt: string }) {
  return (
    <div className="relative shrink-0 w-20 sm:w-40 xl:w-full xl:aspect-[2/1]">
      {(
        [
          ['dark-only', 'light'],
          ['light-only', 'dark'],
        ] as const
      ).map(([visibility, shot]) => (
        <picture key={shot} className={visibility}>
          <source
            media="(min-width: 80rem)"
            srcSet={`${prefix}-${shot}-desktop.webp`}
          />
          <img
            src={`${prefix}-${shot}-mobile.webp`}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        </picture>
      ))}
    </div>
  );
}

// Only projects marked `featured` in src/i18n are shown here; every project in
// the list also feeds the chat and Alexa (scripts/sync-api-profile.mjs).
export default function Projects({ locale }: ProjectsProps) {
  const t = getTranslation(locale);
  const items: ProjectItem[] = t.projects.items;
  const featured = items.filter((project) => project.featured);

  if (featured.length === 0) return null;

  return (
    <section
      id="projects"
      className="min-h-[100dvh] flex items-center px-2 lg:px-8 pt-4 pb-10 lg:py-6"
    >
      <div className="w-full">
        <h2 className="text-lg sm:text-2xl lg:text-4xl font-bold text-text mb-1 sm:mb-2 lg:mb-4">
          {t.projects.title}
        </h2>
        <p className="text-text-secondary text-xs sm:text-base lg:text-lg mb-3 lg:mb-4 2xl:mb-6">
          {t.projects.intro}
        </p>

        <ul className="grid grid-cols-1 xl:grid-cols-3 gap-3 short:gap-2 sm:gap-6 lg:gap-3 2xl:gap-6">
          {featured.map((project) => (
            <li
              key={project.title}
              className="flex xl:flex-col rounded-lg overflow-hidden bg-surface border border-surface"
            >
              {project.screenshots && (
                <Screenshot
                  prefix={project.screenshots}
                  alt={t.projects.screenshotAlt.replace(
                    '{title}',
                    project.title
                  )}
                />
              )}
              <div className="flex flex-col flex-1 min-w-0 p-3 sm:p-4 lg:p-3 xl:p-4 2xl:p-5">
                <h3 className="text-base sm:text-lg 2xl:text-2xl font-semibold text-text mb-1 sm:mb-2 lg:mb-1 xl:mb-2">
                  {project.title}
                </h3>
                <p className="sm:hidden lg:block 2xl:hidden text-text-secondary text-xs xl:text-sm leading-normal mb-2 xl:mb-3">
                  {project.shortDescription ?? project.description}
                </p>
                <p className="hidden sm:block lg:hidden 2xl:block text-text-secondary text-sm leading-relaxed mb-3">
                  {project.description}
                </p>
                <p className="text-text-secondary hidden sm:block lg:hidden xl:block text-xs font-mono mb-4">
                  {project.technologies.join(' · ')}
                </p>
                <div className="flex gap-2 xl:gap-3 mt-auto">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener"
                      className="flex-1 text-center whitespace-nowrap px-2 py-1.5 xl:py-2 border border-accent bg-accent text-surface text-xs sm:text-sm font-medium rounded-lg hover:bg-accent/90 transition-colors"
                    >
                      {project.liveLabel ?? project.title}
                      <span className="sr-only"> {t.projects.newTab}</span>
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-2 py-1.5 xl:py-2 border border-accent text-accent text-xs sm:text-sm font-medium rounded-lg hover:bg-accent/10 transition-colors"
                    >
                      <i
                        className="i-tabler-brand-github w-4 h-4"
                        aria-hidden="true"
                      />
                      {t.projects.sourceCode}
                      <span className="sr-only">
                        {' '}
                        {project.title} {t.projects.newTab}
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
