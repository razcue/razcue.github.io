import type { Messages } from '../utils/i18n';
import {
  getLocalizedPath,
  setStoredLocale,
  type Locale,
} from '../utils/locale';

interface LanguageToggleProps {
  currentPath: string;
  locale: Locale;
  t: Messages<'a11y'>;
}

export default function LanguageToggle({
  currentPath,
  locale,
  t,
}: LanguageToggleProps) {
  const targetLocale: Locale = locale === 'en' ? 'es' : 'en';

  const toggleLanguage = () => {
    setStoredLocale(targetLocale);
    // Keep the current section (hash) when switching
    window.location.href =
      getLocalizedPath(currentPath, targetLocale) + window.location.hash;
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="min-w-10 min-h-7 -my-1 text-sm md:text-base font-medium text-primary hover:text-accent transition-colors cursor-pointer"
      // The accessible name starts with the visible text (WCAG 2.5.3)
      aria-label={t.a11y.switchLanguage}
    >
      {targetLocale.toUpperCase()}
    </button>
  );
}
