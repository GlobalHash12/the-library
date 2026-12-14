import { Book, Chapter, Language } from '../types';
import {
  getCachedCatalog,
  setCachedCatalog,
  getCachedChaptersForLang,
  setCachedChaptersForLang,
} from '../utils/indexedDbCache';
import { resolveBookLanguage } from '../utils/localization';

/**
 * Load the static book catalog from /books/catalog.json,
 * caching in IndexedDB for offline fallback.
 */
export async function getCatalog(options?: { bypassCache?: boolean }): Promise<Book[]> {
  try {
    const res = await fetch('/books/catalog.json', {
      cache: options?.bypassCache ? 'no-cache' : 'default',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      const books = Array.isArray(data?.books) ? (data.books as Book[]) : [];
      if (books.length > 0) {
        await setCachedCatalog(books);
        return books;
      }
    }
  } catch {
    // Offline or network error -> fall back to IndexedDB
  }

  return getCachedCatalog();
}

export interface LoadedBookChaptersResult {
  chapters: Chapter[];
  resolvedLang: Language;
  fromCache: boolean;
}

/**
 * Dynamically fetch ONLY /books/<bookId>/<lang>.json (falling back to the book's
 * first available language if preferredLang isn't available yet) and cache in IndexedDB.
 */
export async function getBookChaptersForLanguage(
  book: Book,
  preferredLang: Language,
  options?: { bypassCache?: boolean }
): Promise<LoadedBookChaptersResult> {
  const resolvedLang = resolveBookLanguage(book, preferredLang);

  if (!options?.bypassCache) {
    const cached = await getCachedChaptersForLang(book.id, resolvedLang);
    if (cached && cached.length > 0) {
      return { chapters: cached, resolvedLang, fromCache: true };
    }
  }

  try {
    const url = `/books/${encodeURIComponent(book.id)}/${encodeURIComponent(resolvedLang)}.json`;
    const res = await fetch(url, {
      cache: options?.bypassCache ? 'no-cache' : 'default',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch ${url} (${res.status})`);
    }

    const data = await res.json();
    const rawChapters = Array.isArray(data?.chapters) ? (data.chapters as Chapter[]) : [];
    const ordered = [...rawChapters].sort(
      (a, b) => Number(a.chapterNumber || 0) - Number(b.chapterNumber || 0)
    );

    if (ordered.length > 0) {
      await setCachedChaptersForLang(book.id, resolvedLang, ordered);
    }

    return { chapters: ordered, resolvedLang, fromCache: false };
  } catch (err) {
    const cached = await getCachedChaptersForLang(book.id, resolvedLang);
    if (cached && cached.length > 0) {
      return { chapters: cached, resolvedLang, fromCache: true };
    }
    throw err;
  }
}
