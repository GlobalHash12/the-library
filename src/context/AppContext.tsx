import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Book,
  BookmarkItem,
  Language,
  ReaderProfile,
  ReadingProgress,
} from '../types';
import { getCatalog } from '../services/storage';
import { safeLocalStorage } from '../utils/safeStorage';
import { getCachedCatalog } from '../utils/indexedDbCache';
import { getLanguageDir, isValidLanguage } from '../utils/localization';

export interface ActiveReaderLaunch {
  book: Book;
  initialChapterNumber?: number;
  initialPageIdx?: number;
  initialLang?: Language;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currentTab: 'store' | 'library' | 'settings';
  setCurrentTab: (tab: 'store' | 'library' | 'settings') => void;

  // Catalog & Books
  books: Book[];
  isLoadingCatalog: boolean;
  refreshCatalog: (bypassCache?: boolean) => Promise<void>;

  // Active Reader
  activeReaderLaunch: ActiveReaderLaunch | null;
  openReader: (
    book: Book,
    options?: { chapterNumber?: number; pageIdx?: number; lang?: Language }
  ) => void;
  closeReader: () => void;

  // Reader Profile
  reader: ReaderProfile;
  updateReaderName: (name: string) => void;

  // Reading Progress & Bookmarks
  progressMap: Record<string, ReadingProgress>;
  saveReadingProgress: (progress: Omit<ReadingProgress, 'updatedAt'>) => void;
  bookmarks: BookmarkItem[];
  toggleBookmark: (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => boolean;
  removeBookmark: (bookmarkId: string) => void;
  isPageBookmarked: (bookId: string, chapterNumber: number, pageIdx: number) => boolean;
  clearReadingData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LANG_KEY = 'the_library_lang';
const READER_KEY = 'the_library_reader';
const PROGRESS_KEY = 'the_library_progress';
const BOOKMARKS_KEY = 'the_library_bookmarks';

function detectInitialLanguage(): Language {
  const saved = safeLocalStorage.getItem(LANG_KEY);
  if (isValidLanguage(saved)) return saved;

  try {
    const tgLang = (window as { Telegram?: { WebApp?: { initDataUnsafe?: { user?: { language_code?: string } } } } })
      ?.Telegram?.WebApp?.initDataUnsafe?.user?.language_code;
    if (tgLang) {
      const short = tgLang.slice(0, 2).toLowerCase();
      if (isValidLanguage(short)) return short;
    }
    const navLang = navigator.language?.slice(0, 2).toLowerCase();
    if (isValidLanguage(navLang)) return navLang;
  } catch {
    // ignore environment access error
  }
  return 'en';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    safeLocalStorage.setItem(LANG_KEY, lang);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.dir = getLanguageDir(language);
    }
  }, [language]);

  const [currentTab, setCurrentTab] = useState<'store' | 'library' | 'settings'>('store');

  const [books, setBooks] = useState<Book[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);

  const refreshCatalog = useCallback(async (bypassCache = false) => {
    setIsLoadingCatalog(true);
    try {
      const loaded = await getCatalog({ bypassCache });
      if (loaded.length > 0 || bypassCache) {
        setBooks(loaded);
      }
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cached = await getCachedCatalog();
        if (active && cached.length > 0) {
          setBooks(cached);
          setIsLoadingCatalog(false);
        }
        const fresh = await getCatalog({ bypassCache: false });
        if (active && fresh.length > 0) {
          setBooks(fresh);
        }
      } finally {
        if (active) setIsLoadingCatalog(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Reader Profile (Telegram WebApp intake + local persistence)
  const [reader, setReader] = useState<ReaderProfile>(() => {
    return safeLocalStorage.getJson<ReaderProfile>(READER_KEY, { name: 'Reader' });
  });

  useEffect(() => {
    try {
      const tg = (window as {
        Telegram?: {
          WebApp?: {
            ready?: () => void;
            expand?: () => void;
            initDataUnsafe?: {
              user?: { id?: number; first_name?: string; last_name?: string; username?: string };
            };
          };
        };
      })?.Telegram?.WebApp;

      if (tg) {
        tg.ready?.();
        tg.expand?.();
        const tgUser = tg.initDataUnsafe?.user;
        if (tgUser) {
          const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');
          const username = tgUser.username ? `@${tgUser.username}` : undefined;
          setReader((prev) => {
            const next: ReaderProfile = {
              name: fullName || username || prev.name || 'Reader',
              telegramUsername: username || prev.telegramUsername,
              telegramId: tgUser.id || prev.telegramId,
            };
            safeLocalStorage.setJson(READER_KEY, next);
            return next;
          });
        }
      }
    } catch {
      // ignore Telegram WebApp absence in regular browsers
    }
  }, []);

  const updateReaderName = useCallback((name: string) => {
    const trimmed = name.trim() || 'Reader';
    setReader((prev) => {
      const next = { ...prev, name: trimmed };
      safeLocalStorage.setJson(READER_KEY, next);
      return next;
    });
  }, []);

  // Active Reader Modal
  const [activeReaderLaunch, setActiveReaderLaunch] = useState<ActiveReaderLaunch | null>(null);

  const openReader = useCallback(
    (
      book: Book,
      options?: { chapterNumber?: number; pageIdx?: number; lang?: Language }
    ) => {
      setActiveReaderLaunch({
        book,
        initialChapterNumber: options?.chapterNumber,
        initialPageIdx: options?.pageIdx,
        initialLang: options?.lang,
      });
    },
    []
  );

  const closeReader = useCallback(() => {
    setActiveReaderLaunch(null);
  }, []);

  // Reading Progress & Bookmarks
  const [progressMap, setProgressMap] = useState<Record<string, ReadingProgress>>(() => {
    return safeLocalStorage.getJson<Record<string, ReadingProgress>>(PROGRESS_KEY, {});
  });

  const saveReadingProgress = useCallback((progress: Omit<ReadingProgress, 'updatedAt'>) => {
    const entry: ReadingProgress = {
      ...progress,
      updatedAt: new Date().toISOString(),
    };
    setProgressMap((prev) => {
      const next = { ...prev, [progress.bookId]: entry };
      safeLocalStorage.setJson(PROGRESS_KEY, next);
      return next;
    });
  }, []);

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    return safeLocalStorage.getJson<BookmarkItem[]>(BOOKMARKS_KEY, []);
  });

  const isPageBookmarked = useCallback(
    (bookId: string, chapterNumber: number, pageIdx: number) => {
      return bookmarks.some(
        (b) =>
          b.bookId === bookId &&
          b.chapterNumber === chapterNumber &&
          b.pageIdx === pageIdx
      );
    },
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (item: Omit<BookmarkItem, 'id' | 'createdAt'>): boolean => {
      let added = false;
      setBookmarks((prev) => {
        const exists = prev.some(
          (b) =>
            b.bookId === item.bookId &&
            b.chapterNumber === item.chapterNumber &&
            b.pageIdx === item.pageIdx
        );
        let next: BookmarkItem[];
        if (exists) {
          next = prev.filter(
            (b) =>
              !(
                b.bookId === item.bookId &&
                b.chapterNumber === item.chapterNumber &&
                b.pageIdx === item.pageIdx
              )
          );
          added = false;
        } else {
          const newItem: BookmarkItem = {
            ...item,
            id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date().toISOString(),
          };
          next = [newItem, ...prev];
          added = true;
        }
        safeLocalStorage.setJson(BOOKMARKS_KEY, next);
        return next;
      });
      return added;
    },
    []
  );

  const removeBookmark = useCallback((bookmarkId: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== bookmarkId);
      safeLocalStorage.setJson(BOOKMARKS_KEY, next);
      return next;
    });
  }, []);

  const clearReadingData = useCallback(() => {
    setProgressMap({});
    setBookmarks([]);
    safeLocalStorage.removeItem(PROGRESS_KEY);
    safeLocalStorage.removeItem(BOOKMARKS_KEY);
  }, []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        currentTab,
        setCurrentTab,
        books,
        isLoadingCatalog,
        refreshCatalog,
        activeReaderLaunch,
        openReader,
        closeReader,
        reader,
        updateReaderName,
        progressMap,
        saveReadingProgress,
        bookmarks,
        toggleBookmark,
        removeBookmark,
        isPageBookmarked,
        clearReadingData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
