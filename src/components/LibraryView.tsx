import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BookCover } from './BookCover';
import { getBookTitle, getPreparedByLabel, t } from '../utils/localization';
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
            ar: 'رفّ القراءة الخاص بي',
            es: 'Mi Estante de Lectura',
            hi: 'मेरा पठन शेल्फ',
            fr: 'Ma Bibliothèque',
            de: 'Mein Leseregal',
            pt: 'Minha Estante de Leitura',
            sw: 'Rafu Yangu ya Kusoma',
            ha: 'Ajiyar Karatuna',
            am: 'የንባብ መደርደሪያዬ',
            om: 'Shelf Dubbisaa Koo',
          })}
        </h1>
        <p className="text-xs text-slate-400">
          {t(language, {
            en: 'Your reading progress, offline cached editions, and saved bookmarks stay stored on this device.',
            ar: 'يتم حفظ تقدم القراءة والنسخ المتاحة دون إنترنت والإشارات المرجعية على هذا الجهاز.',
            es: 'Tu progreso, ediciones sin conexión y marcadores se guardan en este dispositivo.',
            hi: 'आपकी पठन प्रगति, ऑफ़लाइन सहेजे गए संस्करण और बुकमार्क इसी डिवाइस पर रहते हैं।',
            fr: 'Votre progression, vos livres hors ligne et vos favoris sont enregistrés localement.',
            de: 'Dein Lesefortschritt, Offline-Ausgaben und Lesezeichen bleiben auf diesem Gerät gespeichert.',
            pt: 'Seu progresso, edições offline e marcadores ficam salvos neste dispositivo.',
            sw: 'Maendeleo yako, vitabu vya nje ya mtandao na alamisho huhifadhiwa kwenye kifaa hiki.',
            ha: 'Ci gaban karatunka da littattafan offline suna ajiye a wannan na’ura.',
            am: 'የንባብ ሂደትዎ፣ ያለ ኢንተርኔት የተቀመጡ መጽሐፍት እና ዕልባቶች በመሣሪያዎ ላይ ይቀመጣሉ።',
            om: 'Adeemsi dubbisaa fi kitaabonni offline kuufaman meeshaa kana irra taa’u.',
          })}
        </p>
      </div>

      {/* Continue Reading */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">
          {t(language, {
            en: 'Continue Reading',
            ar: 'متابعة القراءة',
            es: 'Seguir Leyendo',
            hi: 'पढ़ना जारी रखें',
            fr: 'Reprendre la Lecture',
            de: 'Weiterlesen',
            pt: 'Continuar Lendo',
            sw: 'Endelea Kusoma',
            ha: 'Ci gaba da Karatu',
            am: 'ንባብዎን ይቀጥሉ',
            om: 'Dubbisa Itti Fufi',
          })}
        </h2>

        {inProgressEntries.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-6 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">
              {t(language, {
                en: 'Open any book from the catalog to start reading and tracking your progress.',
                ar: 'افتح أي كتاب من الفهرس لبدء القراءة وتتبع تقدمك.',
                es: 'Abre cualquier libro del catálogo para empezar a leer.',
                hi: 'पढ़ना शुरू करने के लिए कैटलॉग से कोई भी किताब खोलें।',
                fr: 'Ouvrez un livre du catalogue pour commencer votre lecture.',
                de: 'Öffne ein Buch aus dem Katalog, um mit dem Lesen zu beginnen.',
                pt: 'Abra qualquer livro do catálogo para começar a ler.',
                sw: 'Fungua kitabu chochote kutoka orodhani ili uanze kusoma.',
                ha: 'Buɗe kowane littafi don fara karatu da bibiyar ci gabanka.',
                am: 'ንባብ ለመጀመር ከመጽሐፍት ዝርዝር ውስጥ ማንኛውንም መጽሐፍ ይክፈቱ።',
                om: 'Dubbisa jalqabuuf kuusaa keessaa kitaaba tokko banaa.',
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
                  ar: 'تصفح الفهرس',
                  es: 'Explorar Catálogo',
                  hi: 'कैटलॉग देखें',
                  fr: 'Voir le Catalogue',
                  de: 'Katalog durchsuchen',
                  pt: 'Explorar Catálogo',
                  sw: 'Vinjari Vitabu',
                  ha: 'Duba Littattafai',
                  am: 'መጽሐፍትን ይመልከቱ',
                  om: 'Kuusaa Ilaali',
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
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="font-display text-sm font-bold text-slate-100 truncate">
                      {title}
                    </h3>
                    <div className="text-xs text-slate-300 truncate">{book.author}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {getPreparedByLabel(language, book)}
                    </div>
                    <div className="text-[11px] font-mono text-amber-400 tabular-nums pt-0.5">
                      {t(language, {
                        en: `Chapter ${progress.chapterNumber} · Page ${progress.pageIdx + 1}`,
                        ar: `الفصل ${progress.chapterNumber} · صفحة ${progress.pageIdx + 1}`,
                        es: `Capítulo ${progress.chapterNumber} · Pág. ${progress.pageIdx + 1}`,
                        hi: `अध्याय ${progress.chapterNumber} · पृष्ठ ${progress.pageIdx + 1}`,
                        fr: `Chapitre ${progress.chapterNumber} · Page ${progress.pageIdx + 1}`,
                        de: `Kapitel ${progress.chapterNumber} · Seite ${progress.pageIdx + 1}`,
                        pt: `Capítulo ${progress.chapterNumber} · Pág. ${progress.pageIdx + 1}`,
                        sw: `Sura ${progress.chapterNumber} · Uk. ${progress.pageIdx + 1}`,
                        ha: `Babi ${progress.chapterNumber} · Shafi ${progress.pageIdx + 1}`,
                        am: `ምዕራፍ ${progress.chapterNumber} · ገጽ ${progress.pageIdx + 1}`,
                        om: `Boqonnaa ${progress.chapterNumber} · Fuula ${progress.pageIdx + 1}`,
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
                          ar: 'استئناف',
                          es: 'Continuar',
                          hi: 'जारी रखें',
                          fr: 'Reprendre',
                          de: 'Fortsetzen',
                          pt: 'Retomar',
                          sw: 'Endelea',
                          ha: 'Ci gaba',
                          am: 'ቀጥል',
                          om: 'Itti Fufi',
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
                ar: 'متاح دون إنترنت',
                es: 'Disponible Sin Conexión',
                hi: 'ऑफ़लाइन उपलब्ध',
                fr: 'Disponible Hors Ligne',
                de: 'Offline verfügbar',
                pt: 'Disponível Offline',
                sw: 'Inapatikana Nje ya Mtandao',
                ha: 'Akwai Ba Tare da Intanet ba',
                am: 'ያለ ኢንተርኔት ዝግጁ',
                om: 'Offline Irratti Qophaa’e',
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
                  className="text-start bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 flex items-center gap-3 cursor-pointer transition-colors"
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
              ar: 'الإشارات المرجعية المحفوظة',
              es: 'Marcadores Guardados',
              hi: 'सहेजे गए बुकमार्क',
              fr: 'Signets Enregistrés',
              de: 'Gespeicherte Lesezeichen',
              pt: 'Marcadores Salvos',
              sw: 'Alamisho Zilizohifadhiwa',
              ha: 'Alamomin da Aka Adana',
              am: 'የተቀመጡ ዕልባቶች',
              om: 'Bakka Mallattoo',
            })}
          </h2>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-xs text-slate-500">
            {t(language, {
              en: 'Tap the bookmark icon while reading to save a page here.',
              ar: 'اضغط على أيقونة الإشارة المرجعية أثناء القراءة لحفظ الصفحة هنا.',
              es: 'Toca el marcador mientras lees para guardar una página aquí.',
              hi: 'किसी पृष्ठ को यहाँ सहेजने के लिए पढ़ते समय बुकमार्क आइकन दबाएँ।',
              fr: 'Appuyez sur le signet pendant la lecture pour enregistrer une page.',
              de: 'Tippe beim Lesen auf das Lesezeichensymbol, um eine Seite zu speichern.',
              pt: 'Toque no ícone de marcador durante a leitura para salvar uma página.',
              sw: 'Gusa alama ya alamisho unaposoma ili kuhifadhi ukurasa hapa.',
              ha: 'Taɓa alamar shafi yayin karatu don adana shafin a nan.',
              am: 'ገጽ ለማስቀመጥ በሚያነቡበት ጊዜ የዕልባት ምልክቱን ይጫኑ።',
              om: 'Fuula kana olkaa’uuf yeroo dubbiftan mallattoo bookmark tuqaa.',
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
                    className="flex-1 min-w-0 text-start cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-100 truncate">
                      {bookTitle}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {bm.chapterTitle} ·{' '}
                      <span className="font-mono text-amber-400">
                        {t(language, {
                          en: 'Page',
                          ar: 'صفحة',
                          es: 'Pág.',
                          hi: 'पृष्ठ',
                          fr: 'Page',
                          de: 'Seite',
                          pt: 'Pág.',
                          sw: 'Uk.',
                          ha: 'Shafi',
                          am: 'ገጽ',
                          om: 'Fuula',
                        })}{' '}
                        {bm.pageIdx + 1}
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
