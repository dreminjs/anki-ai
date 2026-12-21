import { pluralizeRu } from './pluralize-ru';

export function formatStreakDays(count: number, locale: string): string {
  if (locale.startsWith('ru')) {
    return `${count} ${pluralizeRu(count, ['день', 'дня', 'дней'])}`;
  }
  if (locale.startsWith('de')) {
    return `${count} ${count === 1 ? 'Tag' : 'Tage'}`;
  }
  return `${count} ${count === 1 ? 'day' : 'days'}`;
}
