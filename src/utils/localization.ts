import { Book, Chapter, Language } from '../types';

export interface LanguageOption {
  code: Language;
  nativeName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', shortLabel: 'AR', dir: 'rtl' },
  { code: 'es', nativeName: 'Español', shortLabel: 'ES', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', shortLabel: 'HI', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', shortLabel: 'FR', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', shortLabel: 'DE', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', shortLabel: 'PT', dir: 'ltr' },
  { code: 'sw', nativeName: 'Kiswahili', shortLabel: 'SW', dir: 'ltr' },
  { code: 'ha', nativeName: 'Hausa', shortLabel: 'HA', dir: 'ltr' },
  { code: 'am', nativeName: 'አማርኛ', shortLabel: 'አማ', dir: 'ltr' },
  { code: 'om', nativeName: 'Afaan Oromoo', shortLabel: 'OM', dir: 'ltr' },
];

export function isValidLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.some((l) => l.code === value);
}

export function getLanguageMeta(lang: Language): LanguageOption {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
}

export function getLanguageDir(lang: Language): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export type LocalizedDictionary = Partial<Record<Language, string>> & { en: string };

/**
 * Translate UI copy with automatic English fallback when a key is omitted.
 */
export function t(lang: Language, strings: LocalizedDictionary): string {
  const val = strings[lang];
  if (typeof val === 'string' && val.trim().length > 0) {
    return val;
  }
  return strings.en;
}

export function getPreparedBy(book: Pick<Book, 'preparedBy'>): string {
  const val = book.preparedBy?.trim();
  return val || 'TYA';
}

export function getPreparedByLabel(lang: Language, book: Pick<Book, 'preparedBy'>): string {
  const by = getPreparedBy(book);
  return t(lang, {
    en: `Prepared by: ${by}`,
    ar: `إعداد: ${by}`,
    es: `Preparado por: ${by}`,
    hi: `प्रस्तुति: ${by}`,
    fr: `Préparé par : ${by}`,
    de: `Bearbeitet von: ${by}`,
    pt: `Preparado por: ${by}`,
    sw: `Imeandaliwa na: ${by}`,
    ha: `Shirya daga: ${by}`,
    am: `የተዘጋጀው በ: ${by}`,
    om: `Kan qopheesse: ${by}`,
  });
}

export function getBookTitle(book: Book, lang: Language): string {
  const preferred = book.titles?.[lang]?.trim();
  if (preferred) return preferred;
  const fallbackEn = book.titles?.en?.trim();
  if (fallbackEn) return fallbackEn;
  const firstAvailable = Object.values(book.titles || {}).find((v) => v && v.trim());
  return firstAvailable?.trim() || book.id;
}

export function getBookSynopsis(book: Book, lang: Language): string {
  const preferred = book.synopses?.[lang]?.trim();
  if (preferred) return preferred;
  const fallbackEn = book.synopses?.en?.trim();
  if (fallbackEn) return fallbackEn;
  const firstAvailable = Object.values(book.synopses || {}).find((v) => v && v.trim());
  return firstAvailable?.trim() || '';
}

export function resolveBookLanguage(book: Book, preferredLang: Language): Language {
  if (Array.isArray(book.availableLanguages) && book.availableLanguages.length > 0) {
    if (book.availableLanguages.includes(preferredLang)) {
      return preferredLang;
    }
    if (book.availableLanguages.includes('en')) {
      return 'en';
    }
    return book.availableLanguages[0];
  }
  return 'en';
}

export function getBookSearchText(book: Book): string {
  return [
    ...Object.values(book.titles || {}),
    ...Object.values(book.synopses || {}),
    book.author,
    getPreparedBy(book),
    book.genre,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function getChapterContent(chapter: Pick<Chapter, 'content'>): string {
  return chapter.content || '';
}
