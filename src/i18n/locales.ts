export const LOCALES = ['fr', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'fr';

/* Locales whose content is written. Others redirect to the default locale. */
export const AVAILABLE_LOCALES: readonly Locale[] = ['fr'];

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function isAvailableLocale(value: string | undefined): value is Locale {
  return AVAILABLE_LOCALES.some((locale) => locale === value);
}

/* Some texts exist in French first; English is optional until phase 5. */
export interface LocalizedText {
  fr: string;
  en?: string;
}

export function pickText(text: LocalizedText, locale: Locale): string {
  if (locale === 'en' && text.en !== undefined) {
    return text.en;
  }
  return text.fr;
}
