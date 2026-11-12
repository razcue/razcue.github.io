// Translations, for server rendering only. Hydrated components must not
// import values from this file (`import type` is fine): that would bundle
// both dictionaries into the page's JavaScript. Pass them `pickMessages(...)`
// as their `t` prop instead.
import en from '../i18n/en';
import es from '../i18n/es';
import type { Locale } from './locale';

export * from './locale';

export type Translation = typeof en;

/** The subset of one locale's dictionary that a component needs. */
export type Messages<K extends keyof Translation> = Pick<Translation, K>;

const translations: Record<Locale, Translation> = { en, es };

export function getTranslation(locale: Locale): Translation {
  return translations[locale];
}

/** One locale's sections, small enough to serialize as an island prop. */
export function pickMessages<K extends keyof Translation>(
  locale: Locale,
  keys: readonly K[]
): Messages<K> {
  const t = translations[locale];
  return Object.fromEntries(keys.map((key) => [key, t[key]])) as Messages<K>;
}
