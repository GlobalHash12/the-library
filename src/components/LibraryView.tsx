import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BookCover } from './BookCover';
import { getBookTitle, t } from '../utils/localization';
import { getOfflineCachedBookKeys } from '../utils/indexedDbCache';
import { BookOpen, Bookmark, Trash2, ArrowRight, WifiOff } from 'lucide-react';
import { Language } from '../types';

export const LibraryView: React.FC = () => {
  const {
    books,
    progressMap,
    bookmarks,
    removeBookmark,
    openReader,
    setCurrentTab,
    language,
  } = useApp();

  const [cachedKeys, setCachedKeys] = useState<string[]>([]);

  useEffect(() => {
    getOfflineCachedBookKeys().then(setCachedKeys);
  }, []);

  const inProgressEntries = Object.values(progressMap)
    .map((progress) => {
      const book = books.find((b) => b.id === progress.bookId);
      return book ? { book, progress } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort(
      (a, b) =>
        new Date(b.progress.updatedAt).getTime() -
        new Date(a.progress.updatedAt).getTime()
    );

  // Group offline cached book languages by bookId
  const offlineBooks = books
    .map((book) => {
      const langs = cachedKeys
        .filter((k) => k.startsWith(`${book.id}__`))
        .map((k) => k.split('__')[1] as Language);
      return langs.length > 0 ? { book, langs } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="space-y-8 pb-28">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-slate-50">
          {t(language, {
            en: 'My Reading Shelf',
            am: 'የንባብ መደርደሪያዬ',
            om: 'Shelf Dubbisaa Koo',
            so: 'Kaydka Akhriskayga',
            ar: 'رفّ القراءة الخاص بي',
            ha: 'Ajiyar Karatuna',
            sw: 'Rafu Yangu ya Kusoma',
            fr: 'Ma Bibliothèque',
            es: 'Mi Estante de Lectura',
          })}
        </h1>
        <p className="text-xs text-slate-400">
          {t(language, {
            en: 'Your reading progress, offline cached editions, and saved bookmarks stay stored on this device.',
            am: 'የንባብ ሂደትዎ፣ ያለ ኢንተርኔት የተቀመጡ መጽሐፍት እና ዕልባቶች በመሣሪያዎ ላይ ይቀመጣሉ።',
            om: 'Adeemsi dubbisaa fi kitaabonni offline kuufaman meeshaa kana irra taa’u.',
            fr: 'Votre progression, vos livres hors ligne et vos favoris sont enregistrés localement.',
            es: 'Tu progreso, ediciones sin conexión y marcadores se guardan en este dispositivo.',
          })}
        </p>
      </div>

      {/* Continue Reading */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">
          {t(language, {
            en: 'Continue Reading',
            am: 'ንባብዎን ይቀጥሉ',
            om: 'Dubbisa Itti Fufi',
            so: 'Sii wad Akhriska',
            ar: 'متابعة القراءة',
            ha: 'Ci gaba da Karatu',
            sw: 'Endelea Kusoma',
            fr: 'Reprendre la Lecture',
            es: 'Seguir Leyendo',
          })}
        </h2>

        {inProgressEntries.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-6 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">
              {t(language, {
                en: 'Open any book from the catalog to start reading and tracking your progress.',
                am: 'ንባብ ለመጀመር ከመጽሐፍት ዝርዝር ውስጥ ማንኛውንም መጽሐፍ ይክፈቱ።',
                om: 'Dubbisa jalqabuuf kuusaa keessaa kitaaba tokko banaa.',
                fr: 'Ouvrez un livre du catalogue pour commencer votre lecture.',
                es: 'Abre cualquier libro del catálogo para empezar a leer.',
              })}
            </p>
            <button
              type="button"
              onClick={() => setCurrentTab('store')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              <span>
                {t(language, {
                  en: 'Browse Catalog',
                  am: 'መጽሐፍትን ይመልከቱ',
                  om: 'Kuusaa Ilaali',
                  fr: 'Voir le Catalogue',
                  es: 'Explorar Catálogo',
                })}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inProgressEntries.map(({ book, progress }) => {
              const title = getBookTitle(book, language);
              return (
                <div
                  key={book.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4"
                >
                  <BookCover book={book} title={title} className="w-16 h-24" />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <h3 className="font-display text-sm font-bold text-slate-100 truncate">
                      {title}
                    </h3>
                    <div className="text-xs text-slate-400 truncate">{book.author}</div>
                    <div className="text-[11px] font-mono text-amber-400 tabular-nums">
                      {t(language, {
                        en: `Chapter ${progress.chapterNumber} · Page ${progress.pageIdx + 1}`,
                        am: `ምዕራፍ ${progress.chapterNumber} · ገጽ ${progress.pageIdx + 1}`,
                        om: `Boqonnaa ${progress.chapterNumber} · Fuula ${progress.pageIdx + 1}`,
                        fr: `Chapitre ${progress.chapterNumber} · Page ${progress.pageIdx + 1}`,
                        es: `Capítulo ${progress.chapterNumber} · Pág. ${progress.pageIdx + 1}`,
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openReader(book, {
                          chapterNumber: progress.chapterNumber,
                          pageIdx: progress.pageIdx,
                          lang: progress.lang,
                        })
                      }
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {t(language, {
                          en: 'Resume',
                          am: 'ቀጥል',
                          om: 'Itti Fufi',
                          fr: 'Reprendre',
                          es: 'Continuar',
                        })}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cached Offline Editions */}
      {offlineBooks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-200">
              {t(language, {
                en: 'Available Offline (Cached)',
                am: 'ያለ ኢንተርኔት ዝግጁ',
                om: 'Offline Irratti Qophaa’e',
                fr: 'Disponible Hors Ligne',
                es: 'Disponible Sin Conexión',
              })}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {offlineBooks.map(({ book, langs }) => {
              const title = getBookTitle(book, language);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => openReader(book, { lang: langs[0] })}
                  className="text-left bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 flex items-center gap-3 cursor-pointer transition-colors"
                >
                  <BookCover book={book} title={title} className="w-12 h-16" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 truncate">{title}</div>
                    <div className="text-[11px] text-emerald-400 font-mono uppercase mt-0.5">
                      {langs.join(' · ')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Bookmarks */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-slate-200">
            {t(language, {
              en: 'Saved Bookmarks',
              am: 'የተቀመጡ ዕልባቶች',
              om: 'Bakka Mallattoo',
              fr: 'Signets Enregistrés',
              es: 'Marcadores Guardados',
            })}
          </h2>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-xs text-slate-500">
            {t(language, {
              en: 'Tap the bookmark icon while reading to save a page here.',
              am: 'ገጽ ለማስቀመጥ በሚያነቡበት ጊዜ የዕልባት ምልክቱን ይጫኑ።',
              om: 'Fuula kana olkaa’uuf yeroo dubbiftan mallattoo bookmark tuqaa.',
              fr: 'Appuyez sur le signet pendant la lecture pour enregistrer une page.',
              es: 'Toca el marcador mientras lees para guardar una página aquí.',
            })}
          </p>
        ) : (
          <div className="space-y-2">
            {bookmarks.map((bm) => {
              const book = books.find((b) => b.id === bm.bookId);
              if (!book) return null;
              const bookTitle = getBookTitle(book, language);
              return (
                <div
                  key={bm.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() =>
                      openReader(book, {
                        chapterNumber: bm.chapterNumber,
                        pageIdx: bm.pageIdx,
                        lang: bm.lang,
                      })
                    }
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-100 truncate">
                      {bookTitle}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {bm.chapterTitle} ·{' '}
                      <span className="font-mono text-amber-400">
                        {t(language, { en: 'Page', am: 'ገጽ', om: 'Fuula' })} {bm.pageIdx + 1}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBookmark(bm.id)}
                    aria-label="Remove bookmark"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
