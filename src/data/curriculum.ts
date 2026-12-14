import { Language, NovelGenre } from '../types';
import { t, LocalizedDictionary } from '../utils/localization';

export interface GenreDef {
  key: NovelGenre;
  names: LocalizedDictionary;
  gradient: string;
  badgeClass: string;
}

export const GENRES: GenreDef[] = [
  {
    key: 'action',
    names: {
      en: 'Action',
      am: 'አክሽን',
      om: 'Gochaa',
      so: 'Ficil',
      ar: 'أكشن',
      ha: 'Jarumta',
      sw: 'Hatua',
      fr: 'Action',
      es: 'Acción',
    },
    gradient: 'from-rose-700 via-red-800 to-slate-900',
    badgeClass: 'text-rose-300',
  },
  {
    key: 'fantasy',
    names: {
      en: 'Fantasy',
      am: 'ፋንታሲ',
      om: 'Faantaasii',
      so: 'Khiyaali',
      ar: 'فانتازيا',
      ha: 'Tatsuniya',
      sw: 'Ndoto',
      fr: 'Fantaisie',
      es: 'Fantasía',
    },
    gradient: 'from-indigo-700 via-violet-800 to-slate-900',
    badgeClass: 'text-indigo-300',
  },
  {
    key: 'adventure',
    names: {
      en: 'Adventure',
      am: 'አድቬንቸር',
      om: 'Imala',
      so: 'Socdaal',
      ar: 'مغامرة',
      ha: 'Kasada',
      sw: 'Matukio',
      fr: 'Aventure',
      es: 'Aventura',
    },
    gradient: 'from-amber-700 via-orange-800 to-slate-900',
    badgeClass: 'text-amber-300',
  },
  {
    key: 'scifi',
    names: {
      en: 'Sci-Fi',
      am: 'ሳይንስ ፊክሽን',
      om: 'Saayinsii Fikshinii',
      so: 'Saynis',
      ar: 'خيال علمي',
      ha: 'Kimiyya',
      sw: 'Sayansi',
      fr: 'Science-Fiction',
      es: 'Ciencia Ficción',
    },
    gradient: 'from-cyan-700 via-sky-800 to-slate-900',
    badgeClass: 'text-cyan-300',
  },
  {
    key: 'thriller',
    names: {
      en: 'Thriller & Mystery',
      am: 'ትሪለር እና ምስጢር',
      om: 'Tiriilara fi Iccitii',
      so: 'Sir iyo Baaris',
      ar: 'إثارة وغموض',
      ha: 'Bincike',
      sw: 'Upelelezi',
      fr: 'Thriller',
      es: 'Suspenso',
    },
    gradient: 'from-slate-700 via-zinc-800 to-slate-950',
    badgeClass: 'text-slate-300',
  },
  {
    key: 'werewolf',
    names: {
      en: 'Werewolf',
      am: 'ዊርዎልፍ',
      om: 'Wiirwoolfii',
      so: 'Yeyga',
      ar: 'المستذئبون',
      ha: 'Sihiri',
      sw: 'Miujiza',
      fr: 'Loup-Garou',
      es: 'Licántropos',
    },
    gradient: 'from-slate-800 via-indigo-900 to-slate-950',
    badgeClass: 'text-indigo-300',
  },
  {
    key: 'dark_romance',
    names: {
      en: 'Dark Romance',
      am: 'ዳርክ ሮማንስ',
      om: 'Jaalala Dukkanaa',
      so: 'Jacayl',
      ar: 'رومانسية داكنة',
      ha: 'Soyayya',
      sw: 'Mapenzi',
      fr: 'Romance Sombre',
      es: 'Romance Oscuro',
    },
    gradient: 'from-rose-900 via-stone-900 to-slate-950',
    badgeClass: 'text-rose-300',
  },
  {
    key: 'drama',
    names: {
      en: 'Drama',
      am: 'ድራማ',
      om: 'Diraamaa',
      so: 'Riwaayad',
      ar: 'دراما',
      ha: 'Wasan Kwaikwayo',
      sw: 'Tamthilia',
      fr: 'Drame',
      es: 'Drama',
    },
    gradient: 'from-orange-700 via-stone-800 to-slate-950',
    badgeClass: 'text-orange-300',
  },
  {
    key: 'classic_historical',
    names: {
      en: 'Classic & Historical',
      am: 'ክላሲክ እና ታሪካዊ',
      om: 'Seenaa fi Durii',
      so: 'Taariikh',
      ar: 'كلاسيكي وتاريخي',
      ha: 'Tarihi',
      sw: 'Historia',
      fr: 'Classique',
      es: 'Clásicos',
    },
    gradient: 'from-yellow-800 via-stone-800 to-slate-950',
    badgeClass: 'text-amber-300',
  },
  {
    key: 'non_fiction',
    names: {
      en: 'Non-Fiction & Essays',
      am: 'ፍልስፍና እና መጣጥፍ',
      om: 'Falaasama',
      so: 'Qoraallo',
      ar: 'فلسفة ومقالات',
      ha: 'Falsafa',
      sw: 'Insha',
      fr: 'Essais',
      es: 'Ensayos',
    },
    gradient: 'from-teal-700 via-emerald-900 to-slate-950',
    badgeClass: 'text-teal-300',
  },
  {
    key: 'spiritual_wisdom',
    names: {
      en: 'Wisdom & Fables',
      am: 'ጥበብ እና ተረቶች',
      om: 'Ogummaa fi Sheekkoo',
      so: 'Xigmad',
      ar: 'حكمة وحكايات',
      ha: 'Hikima',
      sw: 'Hekima',
      fr: 'Sagesse & Fables',
      es: 'Sabiduría',
    },
    gradient: 'from-emerald-700 via-teal-800 to-slate-950',
    badgeClass: 'text-emerald-300',
  },
];

export function getGenreDef(key?: string): GenreDef {
  return GENRES.find((g) => g.key === key) || GENRES[0];
}

export function getGenreName(genre: GenreDef, lang: Language = 'en'): string {
  return t(lang, genre.names);
}

export function getGenreLabel(key: string, lang: Language = 'en'): string {
  const g = getGenreDef(key);
  return getGenreName(g, lang);
}
