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
      ar: 'أكشن',
      es: 'Acción',
      hi: 'एक्शन',
      fr: 'Action',
      de: 'Action',
      pt: 'Ação',
      sw: 'Hatua',
      ha: 'Jarumta',
      am: 'አክሽን',
      om: 'Gochaa',
    },
    gradient: 'from-rose-700 via-red-800 to-slate-900',
    badgeClass: 'text-rose-300',
  },
  {
    key: 'fantasy',
    names: {
      en: 'Fantasy',
      ar: 'فانتازيا',
      es: 'Fantasía',
      hi: 'फ़ैंटेसी',
      fr: 'Fantaisie',
      de: 'Fantasy',
      pt: 'Fantasia',
      sw: 'Ndoto',
      ha: 'Tatsuniya',
      am: 'ፋንታሲ',
      om: 'Faantaasii',
    },
    gradient: 'from-indigo-700 via-violet-800 to-slate-900',
    badgeClass: 'text-indigo-300',
  },
  {
    key: 'adventure',
    names: {
      en: 'Adventure',
      ar: 'مغامرة',
      es: 'Aventura',
      hi: 'रोमांच',
      fr: 'Aventure',
      de: 'Abenteuer',
      pt: 'Aventura',
      sw: 'Matukio',
      ha: 'Kasada',
      am: 'አድቬንቸር',
      om: 'Imala',
    },
    gradient: 'from-amber-700 via-orange-800 to-slate-900',
    badgeClass: 'text-amber-300',
  },
  {
    key: 'scifi',
    names: {
      en: 'Sci-Fi',
      ar: 'خيال علمي',
      es: 'Ciencia Ficción',
      hi: 'साइंस फ़िक्शन',
      fr: 'Science-Fiction',
      de: 'Sci-Fi',
      pt: 'Ficção Científica',
      sw: 'Sayansi',
      ha: 'Kimiyya',
      am: 'ሳይንስ ፊክሽን',
      om: 'Saayinsii Fikshinii',
    },
    gradient: 'from-cyan-700 via-sky-800 to-slate-900',
    badgeClass: 'text-cyan-300',
  },
  {
    key: 'thriller',
    names: {
      en: 'Thriller & Mystery',
      ar: 'إثارة وغموض',
      es: 'Suspenso',
      hi: 'रोमांच और रहस्य',
      fr: 'Thriller',
      de: 'Thriller & Krimi',
      pt: 'Suspense',
      sw: 'Upelelezi',
      ha: 'Bincike',
      am: 'ትሪለር እና ምስጢር',
      om: 'Tiriilara fi Iccitii',
    },
    gradient: 'from-slate-700 via-zinc-800 to-slate-950',
    badgeClass: 'text-slate-300',
  },
  {
    key: 'werewolf',
    names: {
      en: 'Werewolf',
      ar: 'المستذئبون',
      es: 'Licántropos',
      hi: 'वेयरवोल्फ',
      fr: 'Loup-Garou',
      de: 'Werwolf',
      pt: 'Lobisomem',
      sw: 'Miujiza',
      ha: 'Sihiri',
      am: 'ዊርዎልፍ',
      om: 'Wiirwoolfii',
    },
    gradient: 'from-slate-800 via-indigo-900 to-slate-950',
    badgeClass: 'text-indigo-300',
  },
  {
    key: 'dark_romance',
    names: {
      en: 'Dark Romance',
      ar: 'رومانسية داكنة',
      es: 'Romance Oscuro',
      hi: 'डार्क रोमांस',
      fr: 'Romance Sombre',
      de: 'Dark Romance',
      pt: 'Romance Sombrio',
      sw: 'Mapenzi',
      ha: 'Soyayya',
      am: 'ዳርክ ሮማንስ',
      om: 'Jaalala Dukkanaa',
    },
    gradient: 'from-rose-900 via-stone-900 to-slate-950',
    badgeClass: 'text-rose-300',
  },
  {
    key: 'drama',
    names: {
      en: 'Drama',
      ar: 'دراما',
      es: 'Drama',
      hi: 'ड्रामा',
      fr: 'Drame',
      de: 'Drama',
      pt: 'Drama',
      sw: 'Tamthilia',
      ha: 'Wasan Kwaikwayo',
      am: 'ድራማ',
      om: 'Diraamaa',
    },
    gradient: 'from-orange-700 via-stone-800 to-slate-950',
    badgeClass: 'text-orange-300',
  },
  {
    key: 'classic_historical',
    names: {
      en: 'Classic & Historical',
      ar: 'كلاسيكي وتاريخي',
      es: 'Clásicos',
      hi: 'क्लासिक और ऐतिहासिक',
      fr: 'Classique',
      de: 'Klassik & Geschichte',
      pt: 'Clássicos',
      sw: 'Historia',
      ha: 'Tarihi',
      am: 'ክላሲክ እና ታሪካዊ',
      om: 'Seenaa fi Durii',
    },
    gradient: 'from-yellow-800 via-stone-800 to-slate-950',
    badgeClass: 'text-amber-300',
  },
  {
    key: 'non_fiction',
    names: {
      en: 'Non-Fiction & Essays',
      ar: 'فلسفة ومقالات',
      es: 'Ensayos',
      hi: 'निबंध और विचार',
      fr: 'Essais',
      de: 'Sachbuch & Essays',
      pt: 'Ensaios',
      sw: 'Insha',
      ha: 'Falsafa',
      am: 'ፍልስፍና እና መጣጥፍ',
      om: 'Falaasama',
    },
    gradient: 'from-teal-700 via-emerald-900 to-slate-950',
    badgeClass: 'text-teal-300',
  },
  {
    key: 'spiritual_wisdom',
    names: {
      en: 'Wisdom & Fables',
      ar: 'حكمة وحكايات',
      es: 'Sabiduría',
      hi: 'ज्ञान और नीतिकथाएँ',
      fr: 'Sagesse & Fables',
      de: 'Weisheit & Fabeln',
      pt: 'Sabedoria e Fábulas',
      sw: 'Hekima',
      ha: 'Hikima',
      am: 'ጥበብ እና ተረቶች',
      om: 'Ogummaa fi Sheekkoo',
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
