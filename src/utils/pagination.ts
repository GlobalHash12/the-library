import { Chapter } from '../types';

const TARGET_WORDS_PER_PAGE = 250;
const TARGET_CHARS_PER_PAGE = 1400;

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function splitLongParagraph(paragraph: string): string[] {
  const words = paragraph.trim().split(/\s+/);
  const chunks: string[] = [];
  let currentWords: string[] = [];
  let currentChars = 0;

  for (const word of words) {
    const addedChars = (currentWords.length > 0 ? 1 : 0) + word.length;
    if (
      currentWords.length > 0 &&
      (currentWords.length + 1 > TARGET_WORDS_PER_PAGE ||
        currentChars + addedChars > TARGET_CHARS_PER_PAGE)
    ) {
      chunks.push(currentWords.join(' '));
      currentWords = [word];
      currentChars = word.length;
    } else {
      currentWords.push(word);
      currentChars += addedChars;
    }
  }

  if (currentWords.length > 0) {
    chunks.push(currentWords.join(' '));
  }

  return chunks;
}

/**
 * Deterministically paginate chapter content into standardized Kindle-style pages
 * (~250 words or ~1,400 characters per page at paragraph/word boundaries,
 * completely independent of reader font zoom).
 */
export function paginateChapterContent(content: string): string[] {
  const normalized = (content || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return [''];

  const rawParagraphs = normalized
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (rawParagraphs.length === 0) return [normalized];

  const units: string[] = [];
  for (const p of rawParagraphs) {
    if (countWords(p) > TARGET_WORDS_PER_PAGE || p.length > TARGET_CHARS_PER_PAGE) {
      units.push(...splitLongParagraph(p));
    } else {
      units.push(p);
    }
  }

  const pages: string[] = [];
  let currentUnits: string[] = [];
  let currentWords = 0;
  let currentChars = 0;

  for (const unit of units) {
    const unitWords = countWords(unit);
    const unitChars = unit.length + (currentUnits.length > 0 ? 2 : 0);

    if (
      currentUnits.length > 0 &&
      (currentWords + unitWords > TARGET_WORDS_PER_PAGE ||
        currentChars + unitChars > TARGET_CHARS_PER_PAGE)
    ) {
      pages.push(currentUnits.join('\n\n'));
      currentUnits = [unit];
      currentWords = unitWords;
      currentChars = unit.length;
    } else {
      currentUnits.push(unit);
      currentWords += unitWords;
      currentChars += unitChars;
    }
  }

  if (currentUnits.length > 0) {
    pages.push(currentUnits.join('\n\n'));
  }

  return pages.length > 0 ? pages : [''];
}

export function countChapterStandardPages(chapter: Chapter): number {
  return paginateChapterContent(chapter.content || '').length;
}
