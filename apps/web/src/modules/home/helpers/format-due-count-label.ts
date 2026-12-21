import { pluralizeRu } from './pluralize-ru';

export function formatDueCountLabel(count: number, locale: string): string {
  if (locale.startsWith('ru')) {
    return `${count} ${pluralizeRu(count, ['слово', 'слова', 'слов'])}`;
  }
  if (locale.startsWith('de')) {
    return `${count} ${count === 1 ? 'Wort' : 'Wörter'}`;
  }
  return `${count} ${count === 1 ? 'word' : 'words'}`;
}
