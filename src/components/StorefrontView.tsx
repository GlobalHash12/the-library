import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NovelGenre } from '../types';
import { GENRES, getGenreName } from '../data/curriculum';
import {
  getBookSearchText,
  getBookSynopsis,
  getBookTitle,
  t,
} from '../utils/localization';
import { BookCover } from './BookCover';
import { BookOpen, Search, RefreshCw, Loader2 } from 'lucide-react';

export const StorefrontView: React.FC = () => {
  const { books, isLoadingCatalog, openReader, progressMap, language } = useApp();

  const [selectedGenre, setSelectedGenre] = useState<NovelGenre | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = books.filter((book) => {
    if (selectedGenre !== 'all' && book.genre !== selectedGenre) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!getBookSearchText(book).includes(q)) return false;
    }

    return true;
  });

  return (
    <div className="space-y-8 pb-28">
      {/* Editorial Hero */}
      <section className="rounded-2xl bg-slate-900 border border-slate-800/90 p-6 sm:p-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-amber-400 tracking-wide">
            {t(language, {
              en: 'Open Digital Library · Free Forever',
              am: 'ክፍት ዲጂታል ቤተ-መጽሐፍት · ሁልጊዜ ነፃ',
              om: 'Mana Kitaabaa Diijitaalaa Bilisaa',
              so: 'Maktabad Dijitaal ah oo Bilaash ah',
              ar: 'مكتبة رقمية مفتوحة · مجانية دائماً',
              ha: 'Laburaren Dijital Kyauta',
              sw: 'Maktaba ya Kidijitali · Bure Daima',
              fr: 'Bibliothèque Numérique Gratuite',
              es: 'Biblioteca Digital Abierta · Gratis',
            })}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 leading-tight text-balance">
            {t(language, {
              en: 'Read classic stories and novels in your language.',
              am: 'ታዋቂ ታሪኮችን እና ልብ-ወለዶችን በቋንቋዎ በነፃ ያንብቡ።',
              om: 'Asoosamoota fi seenaawwan bebbeekamoo afaan keessaniin dubbisaa.',
              so: 'Ku akhri sheekooyinka caanka ah afkaaga bilaash.',
              ar: 'اقرأ الروايات والقصص الكلاسيكية بلغتك مجاناً.',
              ha: 'Karanta shahararrun littattafai da labarai cikin harshenka.',
              sw: 'Soma riwaya na hadithi maarufu kwa lugha yako bure.',
              fr: 'Lisez des romans et récits classiques dans votre langue.',
              es: 'Lee novelas y relatos clásicos en tu idioma gratis.',
            })}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t(language, {
              en: 'Chapter 1 is open. Watch 1 short ad every 2 chapters to unlock the next 2 chapters!',
              am: 'ምዕራፍ 1 ክፍት ነው። በየ2 ምዕራፎቹ 1 አጭር ማስታወቂያ በማየት ቀጣዮቹን 2 ምዕራፎች ይክፈቱ!',
              om: 'Boqonnaan 1 banaa dha. Boqonnaawwan itti aanan 2 banuuf boqonnaa 2 keessatti beeksisa gabaabaa 1 ilaalaa!',
              so: 'Cutubka 1 waa furan yahay. Daawo 1 xayeysiis gaaban 2dii cutubba si aad u furto 2da cutub ee xiga!',
              ar: 'الفصل 1 مفتوح مجاناً. شاهد إعلاناً قصيراً واحداً كل فصلين لفتح الفصلين التاليين!',
              ha: 'Babi na 1 a buɗe yake. Kalli gajeren talla 1 duk bayan babi 2 don buɗe babi 2 na gaba!',
              sw: 'Sura ya 1 iko wazi. Tazama tangazo 1 fupi kila baada ya sura 2 ili kufungua sura 2 zinazofuata!',
              fr: 'Le chapitre 1 est gratuit. Regardez 1 courte annonce tous les 2 chapitres pour débloquer les 2 chapitres suivants !',
              es: 'El capítulo 1 está abierto. ¡Mira 1 anuncio breve cada 2 capítulos para desbloquear los 2 siguientes!',
            })}
          </p>
        </div>
      </section>

      {/* Search & Genre Filters */}
      <section className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(language, {
              en: 'Search by title, author, or synopsis...',
              am: 'በርዕስ፣ በደራሲ ወይም በማጠቃለያ ይፈልጉ...',
              om: 'Mata duree ykn barreessaan barbaadi...',
              so: 'Ka raadi cinwaan ama qoraa...',
              ar: 'ابحث بالعنوان أو المؤلف...',
              ha: 'Nemo ta suna ko marubuci...',
              sw: 'Tafuta kwa jina au mwandishi...',
              fr: 'Rechercher par titre ou auteur...',
              es: 'Buscar por título o autor...',
            })}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white px-1.5 py-0.5 cursor-pointer"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedGenre('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap border ${
              selectedGenre === 'all'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            {t(language, {
              en: 'All Books',
              am: 'ሁሉም መጽሐፍት',
              om: 'Kitaabota Hunda',
              so: 'Dhammaan',
              ar: 'كل الكتب',
              ha: 'Duka Littattafai',
              sw: 'Vitabu Vyote',
              fr: 'Tous les Livres',
              es: 'Todos',
            })}
          </button>

          {GENRES.map((g) => {
            const active = selectedGenre === g.key;
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => setSelectedGenre(g.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {getGenreName(g, language)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-medium text-slate-300">
            {t(language, {
              en: 'Available Collection',
              am: 'የመጽሐፍት ስብስብ',
              om: 'Kuusaa Kitaabotaa',
              so: 'Ururinta Buugaagta',
              ar: 'المجموعة المتاحة',
              ha: 'Tarin Littattafai',
              sw: 'Mkusanyiko wa Vitabu',
              fr: 'Collection Disponible',
              es: 'Colección Disponible',
            })}
          </span>
          <span className="font-mono tabular-nums">
            {filteredBooks.length}{' '}
            {t(language, {
              en: 'titles',
              am: 'መጽሐፍት',
              om: 'kitaabota',
              so: 'buug',
              ar: 'كتاب',
              ha: 'littattafai',
              sw: 'vitabu',
              fr: 'titres',
              es: 'títulos',
            })}
          </span>
        </div>

        {isLoadingCatalog && books.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
            <span className="text-sm">
              {t(language, {
                en: 'Loading catalog...',
                am: 'ማውጫውን በመጫን ላይ...',
                om: 'Kuusaa fe’aa jira...',
                fr: 'Chargement du catalogue...',
                es: 'Cargando catálogo...',
              })}
            </span>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-14 px-4 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
            <h2 className="font-display text-lg font-semibold text-slate-200">
              {t(language, {
                en: 'No matching books found',
                am: 'ምንም መጽሐፍ አልተገኘም',
                om: 'Kitaabni hin argamne',
                fr: 'Aucun livre trouvé',
                es: 'No se encontraron libros',
              })}
            </h2>
            {(selectedGenre !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGenre('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {t(language, {
                    en: 'Reset Filters',
                    am: 'ማጣሪያውን አፅዳ',
                    om: 'Calaltuu Haqi',
                    fr: 'Réinitialiser',
                    es: 'Restablecer',
                  })}
                </span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBooks.map((book) => {
              const title = getBookTitle(book, language);
              const synopsis = getBookSynopsis(book, language);
              const genreLabel = getGenreName(
                GENRES.find((g) => g.key === book.genre) || GENRES[0],
                language
              );
              const progress = progressMap[book.id];

              return (
                <article
                  key={book.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <BookCover book={book} title={title} className="w-20 h-28 sm:w-24 sm:h-32" />

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="text-xs text-amber-400 font-medium truncate">
                          {genreLabel}
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-50 leading-snug line-clamp-2">
                          {title}
                        </h3>
                        <div className="text-xs text-slate-400 truncate">{book.author}</div>

                        {/* Unboxed metadata with typographic separators */}
                        <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] text-slate-400 font-mono tabular-nums pt-1">
                          <span>
                            {book.chaptersCount}{' '}
                            {t(language, {
                              en: 'Ch',
                              am: 'ምዕ',
                              om: 'Boq',
                              fr: 'Ch',
                              es: 'Cap',
                            })}
                          </span>
                          {book.totalPages ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {book.totalPages}{' '}
                                {t(language, {
                                  en: 'pages',
                                  am: 'ገጽ',
                                  om: 'fuula',
                                  fr: 'pages',
                                  es: 'págs',
                                })}
                              </span>
                            </>
                          ) : null}
                          <span aria-hidden="true">·</span>
                          <span className="uppercase">
                            {book.availableLanguages.join(' / ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {synopsis}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-emerald-400">
                      {t(language, {
                        en: 'Free to Read',
                        am: 'ነፃ ንባብ',
                        om: 'Bilisa',
                        so: 'Bilaash',
                        ar: 'مجاني',
                        ha: 'Kyauta',
                        sw: 'Bure',
                        fr: 'Gratuit',
                        es: 'Gratis',
                      })}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        openReader(
                          book,
                          progress
                            ? {
                                chapterNumber: progress.chapterNumber,
                                pageIdx: progress.pageIdx,
                                lang: progress.lang,
                              }
                            : undefined
                        )
                      }
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {progress
                          ? t(language, {
                              en: `Continue Ch. ${progress.chapterNumber}`,
                              am: `ቀጥል · ምዕ. ${progress.chapterNumber}`,
                              om: `Itti Fufi · Boq. ${progress.chapterNumber}`,
                              fr: `Continuer Ch. ${progress.chapterNumber}`,
                              es: `Seguir Cap. ${progress.chapterNumber}`,
                            })
                          : t(language, {
                              en: 'Read Now',
                              am: 'አሁን አንብብ',
                              om: 'Amma Dubbisi',
                              so: 'Akhri Hadda',
                              ar: 'اقرأ الآن',
                              ha: 'Karanta Yanzu',
                              sw: 'Soma Sasa',
                              fr: 'Lire Maintenant',
                              es: 'Leer Ahora',
                            })}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
