// Locale helpers that are safe to ship to the browser: no dictionaries here.
// Islands import from this file; the translations themselves come in as a
// `t` prop holding only the current locale's sections (see pickMessages in
// ./i18n.ts), so neither dictionary is bundled into client JavaScript.

export type Locale = 'en' | 'es';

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
