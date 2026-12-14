import { Book, Chapter, Language } from '../types';

const DB_NAME = 'the_library_offline_db';
const DB_VERSION = 1;
const STORE_CATALOG = 'catalog_meta';
const STORE_BOOK_CHAPTERS = 'book_lang_chapters';

function getBookLangKey(bookId: string, lang: Language): string {
  return `${bookId}__${lang}`;
}

function openDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('indexedDB' in window)) {
        resolve(null);
        return;
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_CATALOG)) {
          db.createObjectStore(STORE_CATALOG, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_BOOK_CHAPTERS)) {
          db.createObjectStore(STORE_BOOK_CHAPTERS, { keyPath: 'cacheKey' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getCachedCatalog(): Promise<Book[]> {
  try {
    const db = await openDatabase();
    if (!db) return [];

    return await new Promise<Book[]>((resolve) => {
      try {
        const tx = db.transaction(STORE_CATALOG, 'readonly');
        const store = tx.objectStore(STORE_CATALOG);
        const req = store.getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  } catch {
    return [];
  }
}

export async function setCachedCatalog(books: Book[]): Promise<void> {
  try {
    const db = await openDatabase();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_CATALOG, 'readwrite');
        const store = tx.objectStore(STORE_CATALOG);
        store.clear();
        for (const book of books) {
          store.put(book);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {
    // ignore cache failure
  }
}

export async function getCachedChaptersForLang(
  bookId: string,
  lang: Language
): Promise<Chapter[] | null> {
  try {
    const db = await openDatabase();
    if (!db) return null;

    return await new Promise<Chapter[] | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_BOOK_CHAPTERS, 'readonly');
        const store = tx.objectStore(STORE_BOOK_CHAPTERS);
        const req = store.get(getBookLangKey(bookId, lang));
        req.onsuccess = () => {
          const record = req.result;
          if (record && Array.isArray(record.chapters)) {
            resolve(record.chapters as Chapter[]);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  } catch {
    return null;
  }
}

export async function setCachedChaptersForLang(
  bookId: string,
  lang: Language,
  chapters: Chapter[]
): Promise<void> {
  try {
    const db = await openDatabase();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_BOOK_CHAPTERS, 'readwrite');
        const store = tx.objectStore(STORE_BOOK_CHAPTERS);
        store.put({
          cacheKey: getBookLangKey(bookId, lang),
          bookId,
          lang,
          chapters,
          cachedAt: Date.now(),
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {
    // ignore cache failure
  }
}

export async function getOfflineCachedBookKeys(): Promise<string[]> {
  try {
    const db = await openDatabase();
    if (!db) return [];

    return await new Promise<string[]>((resolve) => {
      try {
        const tx = db.transaction(STORE_BOOK_CHAPTERS, 'readonly');
        const store = tx.objectStore(STORE_BOOK_CHAPTERS);
        const req = store.getAllKeys();
        req.onsuccess = () => {
          const keys = Array.isArray(req.result) ? req.result : [];
          resolve(keys.filter((k): k is string => typeof k === 'string'));
        };
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  } catch {
    return [];
  }
}
