export function formatWordsCount(count: number, locale: string): string {
  if (locale === 'ru') {
    const mod100 = count % 100;
    const mod10 = count % 10;
    if (mod100 >= 11 && mod100 <= 14) {
      return `${count} слов`;
    }
    if (mod10 === 1) {
      return `${count} слово`;
    }
    if (mod10 >= 2 && mod10 <= 4) {
      return `${count} слова`;
    }
    return `${count} слов`;
  }

  if (locale === 'de') {
    return `${count} ${count === 1 ? 'Wort' : 'Wörter'}`;
  }

  return `${count} ${count === 1 ? 'word' : 'words'}`;
}
