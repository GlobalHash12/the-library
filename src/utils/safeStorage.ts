/**
 * Crash-proof localStorage wrapper + legacy books cache purge.
 * Never throws in restricted/private WebViews or quota-exceeded environments.
 */

const LEGACY_CACHE_KEYS = [
  'ewket_books_cache',
  'ethio_novel_books_cache',
  'books_cache',
];

export const safeLocalStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setItem(key: string, value: string): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },

  removeItem(key: string): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  },

  getJson<T>(key: string, fallback: T): T {
    try {
      const raw = this.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  setJson(key: string, value: unknown): boolean {
    try {
      return this.setItem(key, JSON.stringify(value));
    } catch {
      return false;
    }
  },
};

export function purgeLegacyBooksLocalStorage(): void {
  for (const key of LEGACY_CACHE_KEYS) {
    safeLocalStorage.removeItem(key);
  }
}
