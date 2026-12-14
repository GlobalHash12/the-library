export type Language =
  | 'en'
  | 'am'
  | 'om'
  | 'so'
  | 'ar'
  | 'ha'
  | 'sw'
  | 'fr'
  | 'es';

export type NovelGenre =
  | 'action'
  | 'fantasy'
  | 'adventure'
  | 'scifi'
  | 'thriller'
  | 'werewolf'
  | 'dark_romance'
  | 'drama'
  | 'classic_historical'
  | 'non_fiction'
  | 'spiritual_wisdom';

export interface Chapter {
  id: string;
  chapterNumber: number;
  title: string;
  content: string;
  pageCount?: number;
}

export interface Book {
  id: string;
  coverUrl?: string;
  author: string;
  genre: NovelGenre;
  availableLanguages: Language[];
  titles: Partial<Record<Language, string>>;
  synopses: Partial<Record<Language, string>>;
  chaptersCount: number;
  totalPages?: number;
}

export interface ReadingProgress {
  bookId: string;
  chapterNumber: number;
  pageIdx: number;
  lang: Language;
  updatedAt: string;
}

export interface BookmarkItem {
  id: string;
  bookId: string;
  chapterNumber: number;
  chapterTitle: string;
  pageIdx: number;
  lang: Language;
  createdAt: string;
}

export interface ReaderProfile {
  name: string;
  telegramUsername?: string;
  telegramId?: number;
}
