import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Chapter, Language } from '../types';
import { getGenreLabel } from '../data/curriculum';
import { getBookChaptersForLanguage } from '../services/storage';
import {
  getChapterUnlockExpiry,
  getGateChapterNumber,
  isChapterUnlocked,
  isDeviceOnline,
  markChapterUnlocked,
  purgeExpiredChapterUnlocks,
  showRewardedChapterAd,
} from '../services/adService';
import { safeLocalStorage } from '../utils/safeStorage';
import { paginateChapterContent } from '../utils/pagination';
import {
  getBookTitle,
  getLanguageDir,
  getLanguageMeta,
  getPreparedByLabel,
  resolveBookLanguage,
  t,
} from '../utils/localization';
import { FloatingAdBanner } from './FloatingAdBanner';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sun,
  Moon,
  Coffee,
  Menu,
  Loader2,
  RefreshCw,
  Lock,
  Play,
  Bookmark,
  Globe,
  WifiOff,
} from 'lucide-react';

type ReaderTheme = 'dark' | 'cream' | 'light';

const ZOOM_STEPS = [80, 90, 100, 110, 120, 130, 140, 150, 160] as const;
type ZoomPercent = (typeof ZOOM_STEPS)[number];

const ZOOM_TEXT_CLASSES: Record<ZoomPercent, string> = {
  80: 'text-xs leading-relaxed',
  90: 'text-sm leading-relaxed',
  100: 'text-base leading-relaxed',
  110: 'text-base sm:text-lg leading-relaxed',
  120: 'text-lg leading-loose',
  130: 'text-lg sm:text-xl leading-loose',
  140: 'text-xl leading-loose',
  150: 'text-xl sm:text-2xl leading-loose',
  160: 'text-2xl leading-loose',
};

export const BookReaderModal: React.FC = () => {
  const {
    activeReaderLaunch,
    closeReader,
    language,
    reader,
    saveReadingProgress,
    toggleBookmark,
    isPageBookmarked,
  } = useApp();

  const activeBook = activeReaderLaunch?.book || null;

  const [bookLang, setBookLang] = useState<Language>('en');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);

  const [isLoadingBook, setIsLoadingBook] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Track unlocked chapters in state synced with safeLocalStorage (1-hour expiry)
  const [unlockTick, setUnlockTick] = useState(0);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [promoFallbackNotice, setPromoFallbackNotice] = useState(false);
  const [offlineUnlockError, setOfflineUnlockError] = useState(false);

  const [zoomPercent, setZoomPercent] = useState<ZoomPercent>(() => {
    const saved = Number(safeLocalStorage.getItem('the_library_reader_zoom') || '100');
    return (ZOOM_STEPS as readonly number[]).includes(saved) ? (saved as ZoomPercent) : 100;
  });

  const [readerTheme, setReaderTheme] = useState<ReaderTheme>(() => {
    const saved = safeLocalStorage.getItem('the_library_reader_theme');
    return saved === 'dark' || saved === 'light' || saved === 'cream' ? saved : 'cream';
  });

  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isBlackedOut, setIsBlackedOut] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const initializedBookRef = useRef<string | null>(null);

  const fetchLanguageChapters = useCallback(
    async (
      book: NonNullable<typeof activeBook>,
      desiredLang: Language,
      bypassCache = false,
      restoreTarget?: { chapterNumber?: number; pageIdx?: number }
    ) => {
      setIsLoadingBook(true);
      setLoadError(null);
      try {
        const result = await getBookChaptersForLanguage(book, desiredLang, { bypassCache });
        setBookLang(result.resolvedLang);
        setChapters(result.chapters);

        if (restoreTarget?.chapterNumber) {
          const targetIdx = result.chapters.findIndex(
            (c) => c.chapterNumber === restoreTarget.chapterNumber
          );
          if (targetIdx >= 0) {
            setCurrentChapterIdx(targetIdx);
            setCurrentPageIdx(Math.max(0, restoreTarget.pageIdx ?? 0));
          } else {
            setCurrentChapterIdx(0);
            setCurrentPageIdx(0);
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load book chapters.';
        setLoadError(msg);
      } finally {
        setIsLoadingBook(false);
      }
    },
    []
  );

  // Initialize reader when activeReaderLaunch changes
  useEffect(() => {
    if (!activeReaderLaunch) {
      initializedBookRef.current = null;
      setChapters([]);
      setCurrentChapterIdx(0);
      setCurrentPageIdx(0);
      setIsTocOpen(false);
      setLoadError(null);
      setIsWatchingAd(false);
      setPromoFallbackNotice(false);
      setOfflineUnlockError(false);
      return;
    }

    purgeExpiredChapterUnlocks();
    setUnlockTick((v) => v + 1);
    const { book, initialChapterNumber, initialPageIdx, initialLang } = activeReaderLaunch;
    const preferred = resolveBookLanguage(book, initialLang || language);
    initializedBookRef.current = book.id;
    setCurrentChapterIdx(0);
    setCurrentPageIdx(0);
    setIsTocOpen(false);
    setOfflineUnlockError(false);
    fetchLanguageChapters(book, preferred, false, {
      chapterNumber: initialChapterNumber,
      pageIdx: initialPageIdx,
    });
  }, [activeReaderLaunch, language, fetchLanguageChapters]);

  // Persist zoom & theme
  useEffect(() => {
    safeLocalStorage.setItem('the_library_reader_zoom', String(zoomPercent));
  }, [zoomPercent]);

  useEffect(() => {
    safeLocalStorage.setItem('the_library_reader_theme', readerTheme);
  }, [readerTheme]);

  // Subtle DRM copy/blur deterrent
  useEffect(() => {
    if (!activeBook) return;

    let revealTimer: number | undefined;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setIsBlackedOut(true);
      } else {
        revealTimer = window.setTimeout(() => setIsBlackedOut(false), 500);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        setIsBlackedOut(true);
        window.setTimeout(() => setIsBlackedOut(false), 2500);
      }
      if ((e.ctrlKey || e.metaKey) && ['p', 's', 'c', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleCopy = (e: ClipboardEvent) => e.preventDefault();

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('copy', handleCopy);

    return () => {
      if (revealTimer) window.clearTimeout(revealTimer);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('copy', handleCopy);
    };
  }, [activeBook]);

  const currentChapter: Chapter | undefined = chapters[currentChapterIdx];

  const isCurrentChapterUnlocked =
    activeBook && currentChapter
      ? (void unlockTick, isChapterUnlocked(activeBook.id, currentChapter.chapterNumber))
      : true;

  // Re-check 1-hour expiration on chapter navigation, focus/visibility changes, and exact expiry timer
  useEffect(() => {
    if (!activeBook || !currentChapter || currentChapter.chapterNumber <= 1) return;

    const expiry = getChapterUnlockExpiry(activeBook.id, currentChapter.chapterNumber);
    if (expiry === null) return;

    const remainingMs = expiry - Date.now();
    if (remainingMs <= 0) {
      setUnlockTick((v) => v + 1);
      return;
    }

    const timerId = window.setTimeout(() => {
      setUnlockTick((v) => v + 1);
    }, Math.min(remainingMs + 50, 2147483647));

    const intervalId = window.setInterval(() => {
      setUnlockTick((v) => v + 1);
    }, 30000);

    return () => {
      window.clearTimeout(timerId);
      window.clearInterval(intervalId);
    };
  }, [activeBook, currentChapter, unlockTick]);

  // Listen for online/focus/visibility changes so expiry & connectivity state stay accurate
  useEffect(() => {
    if (!activeBook) return;
    const handleOnline = () => setOfflineUnlockError(false);
    const handleOffline = () => setUnlockTick((v) => v + 1);
    const handleWake = () => {
      if (document.visibilityState === 'visible') {
        purgeExpiredChapterUnlocks();
        setUnlockTick((v) => v + 1);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleWake);
    document.addEventListener('visibilitychange', handleWake);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleWake);
      document.removeEventListener('visibilitychange', handleWake);
    };
  }, [activeBook]);

  const currentChapterPages = useMemo(() => {
    if (!currentChapter) return [''];
    return paginateChapterContent(currentChapter.content);
  }, [currentChapter]);

  const safePageIdx = Math.min(currentPageIdx, Math.max(0, currentChapterPages.length - 1));

  const chapterPageCounts = useMemo(() => {
    return chapters.map((ch) => paginateChapterContent(ch.content).length);
  }, [chapters]);

  const totalGlobalPages = useMemo(
    () => chapterPageCounts.reduce((sum, count) => sum + count, 0),
    [chapterPageCounts]
  );

  const globalCurrentPageNumber = useMemo(() => {
    if (totalGlobalPages === 0) return 0;
    let offset = 0;
    for (let i = 0; i < currentChapterIdx; i++) {
      offset += chapterPageCounts[i] || 1;
    }
    return offset + safePageIdx + 1;
  }, [chapterPageCounts, currentChapterIdx, safePageIdx, totalGlobalPages]);

  // Save reading progress whenever page/chapter changes on an unlocked chapter
  useEffect(() => {
    if (!activeBook || !currentChapter || !isCurrentChapterUnlocked) return;
    saveReadingProgress({
      bookId: activeBook.id,
      chapterNumber: currentChapter.chapterNumber,
      pageIdx: safePageIdx,
      lang: bookLang,
    });
  }, [
    activeBook,
    currentChapter,
    isCurrentChapterUnlocked,
    safePageIdx,
    bookLang,
    saveReadingProgress,
  ]);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [currentChapterIdx, safePageIdx]);

  const handleWatchAdToUnlock = async () => {
    if (!activeBook || !currentChapter || isWatchingAd) return;

    if (!isDeviceOnline()) {
      setOfflineUnlockError(true);
      setPromoFallbackNotice(false);
      return;
    }

    setOfflineUnlockError(false);
    setIsWatchingAd(true);
    setPromoFallbackNotice(false);
    try {
      const outcome = await showRewardedChapterAd(() => {
        setPromoFallbackNotice(true);
      });
      if (outcome.unlocked) {
        markChapterUnlocked(activeBook.id, currentChapter.chapterNumber);
        setUnlockTick((v) => v + 1);
      } else if (outcome.provider === 'offline') {
        setOfflineUnlockError(true);
      }
    } finally {
      setIsWatchingAd(false);
      setPromoFallbackNotice(false);
    }
  };

  const handleSelectChapter = (idx: number) => {
    setOfflineUnlockError(false);
    setUnlockTick((v) => v + 1);
    if (idx !== currentChapterIdx) {
      setCurrentChapterIdx(idx);
      setCurrentPageIdx(0);
    }
    setIsTocOpen(false);
  };

  const handleSwitchBookLanguage = (nextLang: Language) => {
    if (!activeBook || nextLang === bookLang) return;
    const currentNum = currentChapter?.chapterNumber || 1;
    fetchLanguageChapters(activeBook, nextLang, false, {
      chapterNumber: currentNum,
      pageIdx: 0,
    });
  };

  const handlePrevPage = () => {
    setOfflineUnlockError(false);
    setUnlockTick((v) => v + 1);
    if (safePageIdx > 0) {
      setCurrentPageIdx(safePageIdx - 1);
      return;
    }
    if (currentChapterIdx > 0) {
      const prevIdx = currentChapterIdx - 1;
      const prevPages = paginateChapterContent(chapters[prevIdx]?.content || '');
      setCurrentChapterIdx(prevIdx);
      setCurrentPageIdx(Math.max(0, prevPages.length - 1));
    }
  };

  const handleNextPage = () => {
    setOfflineUnlockError(false);
    setUnlockTick((v) => v + 1);
    if (isCurrentChapterUnlocked && safePageIdx < currentChapterPages.length - 1) {
      setCurrentPageIdx(safePageIdx + 1);
      return;
    }
    if (currentChapterIdx < chapters.length - 1) {
      setCurrentChapterIdx(currentChapterIdx + 1);
      setCurrentPageIdx(0);
    }
  };

  const handleZoomOut = () => {
    const idx = ZOOM_STEPS.indexOf(zoomPercent);
    if (idx > 0) setZoomPercent(ZOOM_STEPS[idx - 1]);
  };

  const handleZoomIn = () => {
    const idx = ZOOM_STEPS.indexOf(zoomPercent);
    if (idx >= 0 && idx < ZOOM_STEPS.length - 1) setZoomPercent(ZOOM_STEPS[idx + 1]);
  };

  if (!activeBook) return null;

  const fontClass = ZOOM_TEXT_CLASSES[zoomPercent];

  const themeStyles = {
    dark: {
      wrapper: 'bg-[#0b0f19] text-slate-200',
      header: 'bg-[#101726]/95 border-slate-800 text-slate-100',
      headerTitle: 'text-white',
      footer: 'bg-[#101726]/95 border-slate-800 text-slate-100',
      footerBtn: 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700',
      chapterNum: 'text-amber-400',
      chapterTitle: 'text-white border-slate-800/80',
      prose: 'text-slate-200',
      controlsBg: 'bg-slate-800/80 border-slate-700',
      controlBtn: 'text-slate-300 hover:text-white',
      watermarkText: 'text-slate-400',
    },
    cream: {
      wrapper: 'bg-[#fbf0d9] text-[#3d2e1e]',
      header: 'bg-[#f4ecd8]/95 border-[#e2d4bd] text-[#3d2e1e]',
      headerTitle: 'text-[#2b1f13]',
      footer: 'bg-[#f4ecd8]/95 border-[#e2d4bd] text-[#3d2e1e]',
      footerBtn: 'bg-[#ebdcb9] hover:bg-[#dfcfa7] text-[#3d2e1e] border-[#d8c599]',
      chapterNum: 'text-[#8c6b3f]',
      chapterTitle: 'text-[#2b1f13] border-[#e2d4bd]',
      prose: 'text-[#3d2e1e]',
      controlsBg: 'bg-[#ebdcb9]/80 border-[#d8c599]',
      controlBtn: 'text-[#5a4228] hover:text-[#2b1f13]',
      watermarkText: 'text-[#6e5133]',
    },
    light: {
      wrapper: 'bg-[#ffffff] text-slate-900',
      header: 'bg-slate-50/95 border-slate-200 text-slate-900',
      headerTitle: 'text-slate-950',
      footer: 'bg-slate-50/95 border-slate-200 text-slate-900',
      footerBtn: 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300',
      chapterNum: 'text-amber-700',
      chapterTitle: 'text-slate-950 border-slate-200',
      prose: 'text-slate-900',
      controlsBg: 'bg-slate-100 border-slate-200',
      controlBtn: 'text-slate-700 hover:text-black',
      watermarkText: 'text-slate-600',
    },
  }[readerTheme];

  const readerIdentifier =
    reader.telegramUsername || (reader.telegramId ? `TG-${reader.telegramId}` : reader.name);
  const watermarkPhrase = `The Library • ${readerIdentifier}`;

  const bookTitleDisplay = getBookTitle(activeBook, bookLang);
  const currentPageContent = currentChapterPages[safePageIdx] ?? '';
  const hasPrevPage = safePageIdx > 0 || currentChapterIdx > 0;
  const hasNextPage =
    (isCurrentChapterUnlocked && safePageIdx < currentChapterPages.length - 1) ||
    currentChapterIdx < chapters.length - 1;

  const bookmarked =
    Boolean(currentChapter) &&
    isPageBookmarked(activeBook.id, currentChapter!.chapterNumber, safePageIdx);

  const handleToggleBookmark = () => {
    if (!currentChapter) return;
    toggleBookmark({
      bookId: activeBook.id,
      chapterNumber: currentChapter.chapterNumber,
      chapterTitle: currentChapter.title,
      pageIdx: safePageIdx,
      lang: bookLang,
    });
  };

  return (
    <div
      dir={getLanguageDir(language)}
      className={`fixed inset-0 z-50 flex flex-col ${themeStyles.wrapper} drm-protected transition-colors duration-200 select-none`}
    >
      {/* Top Reader Bar */}
      <header
        className={`shrink-0 border-b px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 z-30 ${themeStyles.header}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsTocOpen(!isTocOpen)}
            className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border cursor-pointer ${themeStyles.footerBtn}`}
            title="Table of Contents"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className={`text-[11px] font-medium truncate ${themeStyles.chapterNum}`}>
              {getGenreLabel(activeBook.genre, language)} · {activeBook.author} ·{' '}
              <span className="opacity-80">{getPreparedByLabel(language, activeBook)}</span>
            </div>
            <h2 className={`font-display text-sm font-bold truncate ${themeStyles.headerTitle}`}>
              {bookTitleDisplay}
            </h2>
          </div>
        </div>

        {/* Right Controls: Book Edition Lang + Bookmark + 3 Themes + Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          {activeBook.availableLanguages.length > 1 && (
            <div className={`hidden sm:flex items-center rounded-lg px-2 py-1 border ${themeStyles.controlsBg}`}>
              <Globe className="w-3.5 h-3.5 me-1 opacity-70" />
              <select
                value={bookLang}
                onChange={(e) => handleSwitchBookLanguage(e.target.value as Language)}
                aria-label="Edition language"
                className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {activeBook.availableLanguages.map((code) => (
                  <option key={code} value={code} className="bg-slate-900 text-slate-100">
                    {getLanguageMeta(code).shortLabel}
                  </option>
                ))}
              </select>
            </div>
          )}

          {currentChapter && isCurrentChapterUnlocked && (
            <button
              type="button"
              onClick={handleToggleBookmark}
              aria-label="Toggle bookmark"
              className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border cursor-pointer ${
                bookmarked
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : themeStyles.footerBtn
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          )}

          <div className={`flex items-center rounded-lg p-0.5 border ${themeStyles.controlsBg}`}>
            <button
              type="button"
              onClick={() => setReaderTheme('dark')}
              aria-label="Dark theme"
              className={`p-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                readerTheme === 'dark' ? 'bg-slate-700 text-amber-400' : themeStyles.controlBtn
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setReaderTheme('cream')}
              aria-label="Cream theme"
              className={`p-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                readerTheme === 'cream' ? 'bg-[#d8c599] text-[#2b1f13]' : themeStyles.controlBtn
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setReaderTheme('light')}
              aria-label="Light theme"
              className={`p-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                readerTheme === 'light'
                  ? 'bg-white text-slate-950 border border-slate-300'
                  : themeStyles.controlBtn
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={closeReader}
            aria-label="Close reader"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-rose-600/10 hover:bg-rose-600 hover:text-white text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Table of Contents Drawer */}
      {isTocOpen && (
        <div className="absolute top-14 start-0 bottom-0 w-72 sm:w-80 bg-slate-900 border-e border-slate-800 shadow-2xl z-40 p-4 overflow-y-auto text-slate-100">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
            <h3 className="font-semibold text-xs text-slate-300">
              {t(language, {
                en: 'Table of Contents',
                ar: 'فهرس الفصول',
                es: 'Tabla de Contenidos',
                hi: 'विषय-सूची',
                fr: 'Table des Matières',
                de: 'Inhaltsverzeichnis',
                pt: 'Índice',
                sw: 'Orodha ya Sura',
                ha: 'Jerin Babuka',
                am: 'የምዕራፎች ማውጫ',
                om: 'Baafata Boqonnaawwanii',
              })}
            </h3>
            <button
              type="button"
              onClick={() => setIsTocOpen(false)}
              className="text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ×
            </button>
          </div>

          {activeBook.availableLanguages.length > 1 && (
            <div className="mb-3 pb-3 border-b border-slate-800 space-y-1.5">
              <div className="text-[11px] text-slate-400">
                {t(language, {
                  en: 'Edition Language',
                  ar: 'لغة الإصدار',
                  es: 'Idioma del Libro',
                  hi: 'पुस्तक की भाषा',
                  fr: 'Langue du Livre',
                  de: 'Buchsprache',
                  pt: 'Idioma do Livro',
                  sw: 'Lugha ya Toleo',
                  ha: 'Harshen Littafi',
                  am: 'የመጽሐፉ ቋንቋ',
                  om: 'Afaan Kitaabaa',
                })}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeBook.availableLanguages.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSwitchBookLanguage(code)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer border ${
                      bookLang === code
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {getLanguageMeta(code).nativeName}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            {chapters.map((ch, idx) => {
              const unlocked = isChapterUnlocked(activeBook.id, ch.chapterNumber);
              return (
                <button
                  key={ch.id || idx}
                  type="button"
                  onClick={() => handleSelectChapter(idx)}
                  className={`w-full text-start p-2.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 border ${
                    idx === currentChapterIdx
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-semibold'
                      : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="font-mono text-[11px] opacity-70 shrink-0">
                      {ch.chapterNumber}.
                    </span>
                    <span className="line-clamp-2">{ch.title}</span>
                  </div>
                  {ch.chapterNumber <= 1 ? (
                    <span className="text-[10px] font-medium text-emerald-400 shrink-0">
                      {t(language, {
                        en: 'Free',
                        ar: 'مجاني',
                        es: 'Gratis',
                        hi: 'मुफ्त',
                        fr: 'Gratuit',
                        de: 'Frei',
                        pt: 'Grátis',
                        sw: 'Bure',
                        ha: 'Kyauta',
                        am: 'ነፃ',
                        om: 'Bilisa',
                      })}
                    </span>
                  ) : !unlocked ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* DRM Blackout Overlay */}
      {isBlackedOut && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 text-center select-none">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-3">
            <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" />
            <h2 className="font-display text-base font-bold text-white">
              {t(language, {
                en: 'Protected Reader View',
                ar: 'وضع القراءة المحمي',
                es: 'Vista de Lectura Protegida',
                hi: 'सुरक्षित पाठक दृश्य',
                fr: 'Lecture Protégée',
                de: 'Geschützte Leseansicht',
                pt: 'Leitura Protegida',
                sw: 'Mwonekano wa Kusoma Uliolindwa',
                ha: 'Yanayin Karatu Mai Kariya',
                am: 'የተጠበቀ የንባብ ገጽ',
                om: 'Fuula Dubbisaa Eegamaa',
              })}
            </h2>
            <p className="text-xs text-slate-300">
              {t(language, {
                en: 'Return to The Library window to continue reading.',
                ar: 'عُد إلى نافذة The Library لمواصلة القراءة.',
                es: 'Vuelve a la ventana de The Library para seguir leyendo.',
                hi: 'पढ़ना जारी रखने के लिए The Library विंडो पर वापस लौटें।',
                fr: 'Revenez dans The Library pour poursuivre la lecture.',
                de: 'Kehre zu The Library zurück, um weiterzulesen.',
                pt: 'Volte para a janela do The Library para continuar lendo.',
                sw: 'Rudi kwenye dirisha la The Library ili kuendelea kusoma.',
                ha: 'Koma tagar The Library don ci gaba da karatu.',
                am: 'ንባብዎን ለመቀጠል ወደ The Library መስኮት ይመለሱ።',
                om: 'Dubbisuu itti fufuuf gara The Library deebi’aa.',
              })}
            </p>
          </div>
        </div>
      )}

      {/* Main Reader Surface with Subtle The Library Watermark */}
      <main
        ref={mainScrollRef}
        className="relative flex-1 overflow-y-auto px-4 py-8 sm:px-12 md:px-20 max-w-4xl mx-auto w-full"
      >
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0 flex flex-wrap content-start justify-around gap-y-24 gap-x-10 p-6 opacity-[0.08]"
          aria-hidden="true"
        >
          {Array.from({ length: 48 }).map((_, i) => (
            <div
              key={i}
              className={`font-semibold text-xs tracking-wider whitespace-nowrap select-none -rotate-[30deg] ${themeStyles.watermarkText}`}
            >
              {watermarkPhrase}
            </div>
          ))}
        </div>

        <div className={`relative z-10 ${isBlackedOut ? 'blur-3xl' : ''}`}>
          {isLoadingBook ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 opacity-80">
              <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
              <p className="text-sm font-medium">
                {t(language, {
                  en: 'Loading chapter edition...',
                  ar: 'جارٍ تحميل الفصل...',
                  es: 'Cargando edición...',
                  hi: 'अध्याय लोड हो रहा है...',
                  fr: 'Chargement du livre...',
                  de: 'Kapitel wird geladen...',
                  pt: 'Carregando capítulo...',
                  sw: 'Inapakia sura...',
                  ha: 'Ana loda babi...',
                  am: 'መጽሐፉን በመጫን ላይ...',
                  om: 'Kitaaba fe’aa jira...',
                })}
              </p>
            </div>
          ) : loadError ? (
            <div className="py-20 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-400">{loadError}</p>
              <button
                type="button"
                onClick={() => fetchLanguageChapters(activeBook, bookLang, true)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${themeStyles.footerBtn}`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {t(language, {
                    en: 'Retry',
                    ar: 'إعادة المحاولة',
                    es: 'Reintentar',
                    hi: 'पुनः प्रयास करें',
                    fr: 'Réessayer',
                    de: 'Erneut versuchen',
                    pt: 'Tentar novamente',
                    sw: 'Jaribu tena',
                    ha: 'Sake gwadawa',
                    am: 'ዳግም ሞክር',
                    om: 'Irra Deebi’i',
                  })}
                </span>
              </button>
            </div>
          ) : currentChapter ? (
            <article className="space-y-6 max-w-[68ch] mx-auto">
              <div className={`pb-4 border-b ${themeStyles.chapterTitle}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold tracking-wide ${themeStyles.chapterNum}`}>
                    {t(language, {
                      en: `Chapter ${currentChapter.chapterNumber}`,
                      ar: `الفصل ${currentChapter.chapterNumber}`,
                      es: `Capítulo ${currentChapter.chapterNumber}`,
                      hi: `अध्याय ${currentChapter.chapterNumber}`,
                      fr: `Chapitre ${currentChapter.chapterNumber}`,
                      de: `Kapitel ${currentChapter.chapterNumber}`,
                      pt: `Capítulo ${currentChapter.chapterNumber}`,
                      sw: `Sura ya ${currentChapter.chapterNumber}`,
                      ha: `Babi na ${currentChapter.chapterNumber}`,
                      am: `ምዕራፍ ${currentChapter.chapterNumber}`,
                      om: `Boqonnaa ${currentChapter.chapterNumber}`,
                    })}
                  </span>
                  {currentChapter.chapterNumber <= 1 && (
                    <span className="text-xs font-medium text-emerald-500">
                      {t(language, {
                        en: 'Free Chapter',
                        ar: 'فصل مجاني',
                        es: 'Capítulo Gratis',
                        hi: 'मुफ्त अध्याय',
                        fr: 'Chapitre Gratuit',
                        de: 'Gratis-Kapitel',
                        pt: 'Capítulo Grátis',
                        sw: 'Sura ya Bure',
                        ha: 'Babi Kyauta',
                        am: 'ነፃ ምዕራፍ',
                        om: 'Boqonnaa Bilisaa',
                      })}
                    </span>
                  )}
                </div>
                <h1
                  dir={getLanguageDir(bookLang)}
                  className={`font-display text-xl sm:text-2xl font-bold mt-1 ${themeStyles.headerTitle}`}
                >
                  {currentChapter.title}
                </h1>
              </div>

              {!isCurrentChapterUnlocked ? (() => {
                const gateChapter = getGateChapterNumber(currentChapter.chapterNumber);
                const nextOddChapter = gateChapter + 1;
                return (
                /* Sequential Alternating Ad-Supported Unlock Gate (Chapters 2+ with 1-Hour Expiry) */
                <div className="my-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-center text-slate-100 shadow-xl space-y-5 max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                    {offlineUnlockError ? (
                      <WifiOff className="w-6 h-6 text-rose-400" />
                    ) : (
                      <Lock className="w-6 h-6" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      {t(language, {
                        en: `Watch 1 short ad to unlock Chapters ${gateChapter} & ${nextOddChapter}`,
                        ar: `شاهد إعلاناً قصيراً واحداً لفتح الفصلين ${gateChapter} و ${nextOddChapter}`,
                        es: `Mira 1 anuncio breve para desbloquear los Capítulos ${gateChapter} y ${nextOddChapter}`,
                        hi: `अध्याय ${gateChapter} और ${nextOddChapter} अनलॉक करने के लिए 1 छोटा विज्ञापन देखें`,
                        fr: `Regardez 1 courte annonce pour débloquer les Chapitres ${gateChapter} et ${nextOddChapter}`,
                        de: `Schau 1 kurze Werbung, um Kapitel ${gateChapter} & ${nextOddChapter} freizuschalten`,
                        pt: `Assista a 1 anúncio curto para liberar os Capítulos ${gateChapter} e ${nextOddChapter}`,
                        sw: `Tazama tangazo 1 fupi ili kufungua Sura ya ${gateChapter} na ${nextOddChapter}`,
                        ha: `Kalli gajeren talla 1 don buɗe Babi na ${gateChapter} da na ${nextOddChapter}`,
                        am: `ምዕራፍ ${gateChapter} እና ${nextOddChapter}ን ለመክፈት 1 አጭር ማስታወቂያ ይመልከቱ`,
                        om: `Boqonnaa ${gateChapter} fi ${nextOddChapter} banuuf beeksisa gabaabaa 1 ilaalaa`,
                      })}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {t(language, {
                        en: `Chapter 1 is always open. Watching 1 short ad while online unlocks Chapters ${gateChapter} & ${nextOddChapter} for 1 hour—no payment required.`,
                        ar: `الفصل 1 مفتوح دائماً. مشاهدة إعلان قصير واحد أثناء الاتصال بالإنترنت تفتح الفصلين ${gateChapter} و ${nextOddChapter} لمدة ساعة واحدة مجاناً.`,
                        es: `El capítulo 1 siempre está abierto. Ver 1 anuncio breve con conexión desbloquea los Capítulos ${gateChapter} y ${nextOddChapter} durante 1 hora gratis.`,
                        hi: `अध्याय 1 हमेशा खुला है। ऑनलाइन रहते हुए 1 छोटा विज्ञापन देखने से अध्याय ${gateChapter} और ${nextOddChapter} 1 घंटे के लिए मुफ्त खुल जाते हैं।`,
                        fr: `Le chapitre 1 est toujours ouvert. Regarder 1 courte annonce en ligne débloque les Chapitres ${gateChapter} et ${nextOddChapter} pendant 1 heure gratuitement.`,
                        de: `Kapitel 1 ist immer frei. Eine kurze Werbung online schaltet Kapitel ${gateChapter} & ${nextOddChapter} kostenlos für 1 Stunde frei.`,
                        pt: `O capítulo 1 está sempre aberto. Ver 1 anúncio curto online libera os Capítulos ${gateChapter} e ${nextOddChapter} por 1 hora grátis.`,
                        sw: `Sura ya 1 iko wazi daima. Kutazama tangazo 1 fupi ukiwa mtandaoni kunafungua Sura ya ${gateChapter} na ${nextOddChapter} kwa saa 1 bila malipo.`,
                        ha: `Babi na 1 a buɗe yake koyaushe. Kallon gajeren talla 1 yayin da kake kan layi yana buɗe Babi na ${gateChapter} da na ${nextOddChapter} na tsawon awa 1.`,
                        am: `ምዕራፍ 1 ሁልጊዜ ክፍት ነው። ኢንተርኔት አብርተው 1 አጭር ማስታወቂያ ሲያዩ ምዕራፍ ${gateChapter} እና ${nextOddChapter} ለ1 ሰዓት ያለ ክፍያ ይከፈታሉ።`,
                        om: `Boqonnaan 1 yeroo hunda banaa dha. Intarneetii banuun beeksisa gabaabaa 1 yoo ilaaltan Boqonnaan ${gateChapter} fi ${nextOddChapter} sa'aatii 1f ni banamu.`,
                      })}
                    </p>
                  </div>

                  {offlineUnlockError && (
                    <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 space-y-3">
                      <p className="font-medium leading-relaxed">
                        {t(language, {
                          en: 'Please turn on your internet connection to unlock this chapter.',
                          ar: 'يرجى تشغيل اتصال الإنترنت لفتح هذا الفصل.',
                          es: 'Por favor, activa tu conexión a Internet para desbloquear este capítulo.',
                          hi: 'इस अध्याय को अनलॉक करने के लिए कृपया अपना इंटरनेट कनेक्शन चालू करें।',
                          fr: 'Veuillez activer votre connexion Internet pour débloquer ce chapitre.',
                          de: 'Bitte schalte deine Internetverbindung ein, um dieses Kapitel freizuschalten.',
                          pt: 'Ative sua conexão com a internet para desbloquear este capítulo.',
                          sw: 'Tafadhali washa mtandao wako wa intaneti ili kufungua sura hii.',
                          ha: 'Da fatan za a kunna intanet don buɗe wannan babi.',
                          am: 'ቀጣዩን ምዕራፍ ለመክፈት እባክዎ ኢንተርኔት ያብሩ።',
                          om: 'Boqonnaa kana banuuf maaloo intarneetii keessan banaa.',
                        })}
                      </p>
                      <button
                        type="button"
                        onClick={handleWatchAdToUnlock}
                        disabled={isWatchingAd}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>
                          {t(language, {
                            en: 'Retry',
                            ar: 'إعادة المحاولة',
                            es: 'Reintentar',
                            hi: 'पुनः प्रयास करें',
                            fr: 'Réessayer',
                            de: 'Erneut versuchen',
                            pt: 'Tentar novamente',
                            sw: 'Jaribu tena',
                            ha: 'Sake gwadawa',
                            am: 'ዳግም ሞክር',
                            om: 'Irra Deebi’i',
                          })}
                        </span>
                      </button>
                    </div>
                  )}

                  {promoFallbackNotice && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-amber-300">
                      {t(language, {
                        en: `Opening sponsor message — unlocking Chapters ${gateChapter} & ${nextOddChapter} in 3 seconds...`,
                        ar: `جارٍ فتح الفصلين ${gateChapter} و ${nextOddChapter} خلال 3 ثوانٍ...`,
                        es: `Desbloqueando los Capítulos ${gateChapter} y ${nextOddChapter} en 3 segundos...`,
                        hi: `अध्याय ${gateChapter} और ${nextOddChapter} 3 सेकंड में अनलॉक हो रहे हैं...`,
                        fr: `Déblocage des Chapitres ${gateChapter} et ${nextOddChapter} dans 3 secondes...`,
                        de: `Kapitel ${gateChapter} & ${nextOddChapter} werden in 3 Sekunden freigeschaltet...`,
                        pt: `Liberando Capítulos ${gateChapter} e ${nextOddChapter} em 3 segundos...`,
                        sw: `Inafungua Sura ya ${gateChapter} na ${nextOddChapter} baada ya sekunde 3...`,
                        ha: `Ana buɗe Babi na ${gateChapter} da ${nextOddChapter} cikin daƙiƙa 3...`,
                        am: `ምዕራፍ ${gateChapter} እና ${nextOddChapter} በ3 ሰከንድ ውስጥ ይከፈታሉ...`,
                        om: `Boqonnaan ${gateChapter} fi ${nextOddChapter} sekondii 3 keessatti banamaa jiru...`,
                      })}
                    </div>
                  )}

                  {!offlineUnlockError && (
                    <button
                      type="button"
                      onClick={handleWatchAdToUnlock}
                      disabled={isWatchingAd}
                      className="w-full min-h-[44px] bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold py-3 px-4 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isWatchingAd ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>
                            {t(language, {
                              en: 'Unlocking Chapters...',
                              ar: 'جارٍ فتح الفصول...',
                              es: 'Desbloqueando capítulos...',
                              hi: 'अध्याय अनलॉक हो रहे हैं...',
                              fr: 'Déblocage des chapitres...',
                              de: 'Kapitel werden freigeschaltet...',
                              pt: 'Liberando capítulos...',
                              sw: 'Inafungua sura...',
                              ha: 'Ana buɗe babuka...',
                              am: 'ምዕራፎቹን በመክፈት ላይ...',
                              om: 'Boqonnaawwan banaa jira...',
                            })}
                          </span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>
                            {t(language, {
                              en: `Watch 1 Short Ad · Unlock Ch. ${gateChapter} & ${nextOddChapter}`,
                              ar: `شاهد إعلاناً · افتح الفصلين ${gateChapter} و ${nextOddChapter}`,
                              es: `Ver 1 Anuncio · Desbloquear Cap. ${gateChapter} y ${nextOddChapter}`,
                              hi: `1 छोटा विज्ञापन देखें · अध्याय ${gateChapter} व ${nextOddChapter} खोलें`,
                              fr: `Voir 1 Annonce · Débloquer Ch. ${gateChapter} & ${nextOddChapter}`,
                              de: `1 Werbung ansehen · Kap. ${gateChapter} & ${nextOddChapter} öffnen`,
                              pt: `Ver 1 Anúncio · Liberar Cap. ${gateChapter} e ${nextOddChapter}`,
                              sw: `Tazama Tangazo 1 · Fungua Sura ${gateChapter} & ${nextOddChapter}`,
                              ha: `Kalli Talla 1 · Buɗe Babi ${gateChapter} da ${nextOddChapter}`,
                              am: `1 ማስታወቂያ በማየት ምዕ. ${gateChapter} እና ${nextOddChapter} ክፈት`,
                              om: `Beeksisa 1 Ilaaluun Boq. ${gateChapter} & ${nextOddChapter} Bani`,
                            })}
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                );
              })() : (
                <div
                  dir={getLanguageDir(bookLang)}
                  className={`whitespace-pre-wrap space-y-4 ${fontClass} ${themeStyles.prose}`}
                >
                  {currentPageContent}
                </div>
              )}
            </article>
          ) : (
            <div className="text-center py-20 opacity-60 text-sm">
              {t(language, {
                en: 'No chapters available.',
                ar: 'لا توجد فصول متاحة.',
                es: 'No hay capítulos disponibles.',
                hi: 'कोई अध्याय उपलब्ध नहीं है।',
                fr: 'Aucun chapitre disponible.',
                de: 'Keine Kapitel verfügbar.',
                pt: 'Nenhum capítulo disponível.',
                sw: 'Hakuna sura zinazopatikana.',
                ha: 'Babu babuka da ake da su.',
                am: 'ምንም ምዕራፍ አልተገኘም።',
                om: 'Boqonnaan hin argamne.',
              })}
            </div>
          )}
        </div>
      </main>

      {/* Dismissible Bottom Banner Slot inside Reader */}
      <FloatingAdBanner variant="reader" />

      {/* Bottom Reader Controls: Prev/Next Page + Page X / Y + Font Zoom (A- | 100% | A+) */}
      <footer
        className={`shrink-0 border-t px-3 sm:px-4 py-2 flex items-center justify-between gap-2 z-30 ${themeStyles.footer}`}
      >
        <button
          type="button"
          disabled={isLoadingBook || !hasPrevPage || chapters.length === 0}
          onClick={handlePrevPage}
          className={`min-h-[40px] flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl border disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer ${themeStyles.footerBtn}`}
        >
          <ChevronLeft className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
          <span className="hidden sm:inline">
            {t(language, {
              en: 'Prev',
              ar: 'السابق',
              es: 'Ant.',
              hi: 'पिछला',
              fr: 'Préc.',
              de: 'Zurück',
              pt: 'Ant.',
              sw: 'Nyuma',
              ha: 'Baya',
              am: 'ቀዳሚ',
              om: 'Duraa',
            })}
          </span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-xs font-mono font-semibold tabular-nums opacity-85 whitespace-nowrap">
            {totalGlobalPages > 0 ? `${globalCurrentPageNumber} / ${totalGlobalPages}` : '0 / 0'}
          </span>

          <div className={`flex items-center rounded-xl p-0.5 border ${themeStyles.controlsBg}`}>
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoomPercent <= ZOOM_STEPS[0]}
              className={`px-2 py-1 text-xs font-bold transition-colors cursor-pointer disabled:opacity-35 ${themeStyles.controlBtn}`}
              title="Decrease Font Size"
            >
              A-
            </button>
            <span className="px-1.5 text-[11px] font-mono font-semibold tabular-nums opacity-80 min-w-[40px] text-center">
              {zoomPercent}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoomPercent >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
              className={`px-2 py-1 text-xs font-bold transition-colors cursor-pointer disabled:opacity-35 ${themeStyles.controlBtn}`}
              title="Increase Font Size"
            >
              A+
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={isLoadingBook || !hasNextPage || chapters.length === 0}
          onClick={handleNextPage}
          className={`min-h-[40px] flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl border disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer ${themeStyles.footerBtn}`}
        >
          <span className="hidden sm:inline">
            {t(language, {
              en: 'Next',
              ar: 'التالي',
              es: 'Sig.',
              hi: 'अगला',
              fr: 'Suiv.',
              de: 'Weiter',
              pt: 'Próx.',
              sw: 'Mbele',
              ha: 'Gaba',
              am: 'ቀጣይ',
              om: 'Itti Aanu',
            })}
          </span>
          <ChevronRight className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
        </button>
      </footer>
    </div>
  );
};
