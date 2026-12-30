import LanguageToggle from './LanguageToggle';
import { useState, useEffect } from 'preact/compat';
import ThemeToggle from './ThemeToggle';
import type { Messages } from '../utils/i18n';
import type { Locale } from '../utils/locale';
import ChatWithToast from './ChatWithToast';
import DownloadWithToast from './DownloadWithToast';

interface SideBarProps {
  locale: Locale;
  t: Messages<'a11y' | 'nav' | 'chat' | 'hero'>;
  showNavigation?: boolean;
  currentPath?: string;
}

// Map of paths to their parent/back navigation
const backNavigationMap: Record<string, string> = {
  '/blog': '/',
  '/es/blog': '/es/',
};

export default function Sidebar({
  locale,
  t,
  showNavigation = false,
  currentPath = '/',
}: SideBarProps) {
  // Determine back navigation URL
  const getBackUrl = () => {
    // Normalize path (remove trailing slash for comparison)
    const normalizedPath = currentPath.endsWith('/')
      ? currentPath.slice(0, -1)
      : currentPath;

    // Check exact match first
    if (backNavigationMap[normalizedPath]) {
      return backNavigationMap[normalizedPath];
    }

    // Check if it's a blog post page (any path under /blog/ that's not the index)
    if (
      (currentPath.startsWith('/blog/') || currentPath.startsWith('/blog')) &&
      currentPath !== '/blog' &&
      currentPath !== '/blog/' &&
      !currentPath.startsWith('/blog/tag/')
    ) {
      return '/blog/';
    }
    if (
      (currentPath.startsWith('/es/blog/') ||
        currentPath.startsWith('/es/blog')) &&
      currentPath !== '/es/blog' &&
      currentPath !== '/es/blog/' &&
      !currentPath.startsWith('/es/blog/tag/')
    ) {
      return '/es/blog/';
    }

    // Default: go back in history
    return null;
  };

  const backUrl = getBackUrl();

  const handleBack = () => {
    if (backUrl) {
      window.location.href = backUrl;
    } else {
      window.history.back();
    }
  };

  const [activeSection, setActiveSection] = useState('about');

  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        'about',
        'projects',
        'experience',
        'open-to',
        'contact',
      ];
      const mainContent = document.querySelector(
        '#main-content .overflow-y-auto'
      );

      if (!mainContent) return;

      // Find which section is currently in view
      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const rect = element.getBoundingClientRect();
          const mainRect = mainContent.getBoundingClientRect();

          // Check if section is in viewport
          if (rect.top >= mainRect.top && rect.top <= mainRect.top + 200) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    const mainContent = document.querySelector(
      '#main-content .overflow-y-auto'
    );
    if (mainContent) {
      mainContent.addEventListener('scroll', handleScroll);
      return () => mainContent.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    { id: 'about', label: t.nav.about },
    { id: 'projects', label: t.nav.projects },
    { id: 'experience', label: t.nav.experience },
    { id: 'open-to', label: t.nav.openTo },
    { id: 'contact', label: t.nav.contact },
  ];

  return (
    <div className="flex flex-col items-center h-full pt-2 pb-8">
      {/* Back Button - Show when not on home page */}
      {currentPath !== '/' && currentPath !== '/es/' && (
        <>
          <button
            onClick={handleBack}
            className="my-4 text-text-secondary hover:text-accent transition-colors cursor-pointer"
            aria-label={t.a11y.goBack}
          >
            <i className="i-tabler-arrow-left w-6 h-6" />
          </button>
          <div className="w-px flex-1 bg-text-secondary opacity-30 mb-4 md:mb-6"></div>
        </>
      )}

      {/* Spacer to push content to bottom when no back button */}
      {(currentPath === '/' || currentPath === '/es/') && (
        <div className="flex-1"></div>
      )}

      {/* Main Navigation - Only show on home page */}
      {showNavigation && (
        <>
          {/* Each button is larger than its square, so it's easy to tap. The
              negative margins keep the squares where they were. */}
          <ul className="block lg:hidden -mt-2 mb-0 md:mb-4">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => scrollToSection(item.id)}
                  className="flex items-center justify-center w-10 h-7 cursor-pointer"
                  aria-label={item.label}
                  aria-current={
                    activeSection === item.id ? 'location' : undefined
                  }
                >
                  <div
                    className={`w-3 h-3 border-2 duration-500 transition-all ${activeSection === item.id ? 'border-accent rotate-65' : 'border-text-secondary opacity-30'}`}
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* Vertical Line above links */}
          <div className="block lg:hidden w-px flex-1 bg-text-secondary opacity-30 mb-2 md:mb-6 max-h-4 md:max-h-16 lg:max-h-32"></div>
        </>
      )}

      {/* Blog Link */}
      <div className="block lg:hidden border-t border-surface mb-0 md:mb-6">
        <ul className="space-y-1 md:space-y-2">
          <li>
            <a
              href={locale === 'es' ? '/es/blog/' : '/blog/'}
              className="pl-2 pr-2 -ml-2 -mr-2 text-text-secondary hover:text-accent transition-colors text-xs md:text-sm font-medium tracking-widest"
              style={{ writingMode: 'vertical-rl' }}
            >
              <span className="font-medium">{t.nav.blog}</span>
            </a>
          </li>
          <li>
            <div className="w-px h-2 md:h-4 ml-2 flex-1 bg-text-secondary opacity-30 hidden md:block mb-0 md:mb-4"></div>
          </li>
        </ul>
      </div>

      {/* Vertical Line above download */}
      <div className="block lg:hidden w-px flex-1 bg-text-secondary opacity-30 mb-2 md:mb-6 max-h-4 md:max-h-16 lg:max-h-32"></div>

      {/* Download Resume Button */}
      <div className="block lg:hidden mb-0 md:mb-6">
        <a
          className="i-tabler-brand-github?mask text-2xl bg-text-secondary hover:bg-accent transition-colors mt-2 md:mt-2.5"
          href="https://github.com/razcue"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.a11y.github}
        />
      </div>

      {/* Vertical Line above theme */}
      <div className="block lg:hidden w-px flex-1 bg-text-secondary opacity-30 mb-0 md:mb-6 max-h-0 md:max-h-16 lg:max-h-32"></div>

      {/* Theme Toggle */}
      <div className="mb-0 md:mb-1">
        <ThemeToggle t={t} />
      </div>

      {/* Chat with Toast */}
      <div className="mb-1.5 md:mb-2.5">
        <ChatWithToast locale={locale} t={t} />
      </div>

      {/* Download with Toast */}
      <div className="block lg:hidden mb-1.5 md:mb-2.5">
        <DownloadWithToast t={t} />
      </div>

      {/* Language Toggle - Horizontal */}
      <div className="mb-2 md:mb-6">
        <LanguageToggle currentPath={currentPath} locale={locale} t={t} />
      </div>

      {/* Vertical Line above email */}
      <div className="w-px flex-1 bg-text-secondary opacity-30 mb-4 md:mb-6 max-h-4 md:max-h-16 lg:max-h-32"></div>

      {/* Vertical Email */}
      <div className="flex flex-col items-center">
        <a
          href="mailto:razcue@yandex.com"
          className="pl-2 pr-2 -ml-2 -mr-2 text-text-secondary hover:text-accent transition-colors text-xs md:text-sm font-medium tracking-widest"
          style={{ writingMode: 'vertical-rl' }}
        >
          razcue@yandex.com
        </a>
      </div>

      {/* Vertical Line below email */}
      <div className="w-px flex-1 bg-text-secondary opacity-30 mt-4 md:mt-6 max-h-16 lg:max-h-32"></div>
    </div>
  );
}
