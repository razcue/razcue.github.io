import en from '../i18n/en';
import es from '../i18n/es';

export type Locale = 'en' | 'es';

const translations = {
  en,
  es,
} as const;

export function getTranslation(locale: Locale) {
  return translations[locale];
}

export function getLocaleFromUrl(url: URL): Locale {
  const [, locale] = url.pathname.split('/');
  return locale === 'es' ? 'es' : 'en';
}

export function getLocalizedPath(pathname: string, locale: Locale): string {
  // Remove leading slash
  let path = pathname.startsWith('/') ? pathname.slice(1) : pathname;

  // Remove existing locale prefix if present
  if (path.startsWith('es/')) {
    path = path.slice(3);
  }

  // If it's the home page
  if (path === '' || path === 'index.html') {
    return locale === 'en' ? '/' : '/es/';
  }

  // For other pages, add locale prefix for Spanish, none for English
  return locale === 'en' ? `/${path}` : `/es/${path}`;
}

/**
 * Set locale in localStorage
 */
export function setStoredLocale(locale: Locale): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('locale', locale);
  }
}
