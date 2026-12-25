import type { TCuratedPackCategory } from 'types';
import type { CardPackItem } from '../models/card-pack.interface';

export const CURATED_PACK_CATEGORIES: readonly TCuratedPackCategory[] = [
  'live_speech',
  'phrasal_verbs',
  'collocations',
  'media_books',
  'exams',
  'work_it',
  'travel_daily',
  'native_age',
] as const;

const VALID_CATEGORIES = new Set<string>(CURATED_PACK_CATEGORIES);

const KEY_SNIPPETS: ReadonlyArray<
  readonly [TCuratedPackCategory, readonly string[]]
> = [
  ['native_age', ['_age_', 'age_0_', 'age_3_', 'age_6_', 'age_12_', 'age_16_']],
  ['phrasal_verbs', ['phrasal', 'phrases_get']],
  ['collocations', ['phrases_do_make', 'phrases_take_have_give', 'polysemy']],
  ['live_speech', ['live_', 'slang', 'small_talk', 'emotion']],
  ['media_books', ['movies_', 'books_', 'media_']],
  ['exams', ['exam']],
  ['work_it', ['_it_', 'it_essentials', 'work_']],
  ['travel_daily', ['travel_', 'daily_']],
];

const INTEREST_CATEGORY_FALLBACK: Readonly<
  Record<string, TCuratedPackCategory>
> = {
  movies_tv_music: 'media_books',
  books_reading: 'media_books',
  it_technology: 'work_it',
  business_career: 'work_it',
  money_finance: 'work_it',
  science_inventions: 'exams',
  history: 'exams',
  news_society: 'exams',
  nature_environment: 'exams',
  relationships_family: 'live_speech',
  culture_traditions: 'live_speech',
  psychology_self_development: 'live_speech',
  travel: 'travel_daily',
  daily_life_household: 'travel_daily',
  food_cooking: 'travel_daily',
  health_fitness: 'travel_daily',
};

export function resolveClientPackCategory(
  pack: Pick<CardPackItem, 'key' | 'categoryTag' | 'interest'>,
): TCuratedPackCategory {
  if (pack.categoryTag && VALID_CATEGORIES.has(pack.categoryTag)) {
    return pack.categoryTag;
  }

  const lowerKey = pack.key.toLowerCase();
  for (const [category, snippets] of KEY_SNIPPETS) {
    if (snippets.some((snippet) => lowerKey.includes(snippet))) {
      return category;
    }
  }

  const byInterest = INTEREST_CATEGORY_FALLBACK[pack.interest.key];
  if (byInterest) {
    return byInterest;
  }

  return 'travel_daily';
}

export function resolveLocalizedPackTitle(
  pack: Pick<CardPackItem, 'name' | 'key'>,
  locale: string,
): string {
  return pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;
}
