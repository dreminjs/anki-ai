import { formatWordsCount } from './format-words-count';

export function formatAccusativeWords(count: number, locale: string): string {
  return formatWordsCount(count, locale);
}
