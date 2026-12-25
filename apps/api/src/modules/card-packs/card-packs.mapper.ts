import type { TCuratedPackCategory } from 'types';
import type { Prisma } from '../../../generated/prisma/client.js';

export const INTEREST_KEYS_BY_CATEGORY: Record<
  TCuratedPackCategory,
  readonly string[]
> = {
  live_speech: [
    'culture_traditions',
    'psychology_self_development',
    'relationships_family',
  ],
  phrasal_verbs: [],
  collocations: [],
  media_books: ['movies_tv_music', 'books_reading'],
  exams: [
    'science_inventions',
    'history',
    'news_society',
    'nature_environment',
  ],
  work_it: ['it_technology', 'business_career', 'money_finance'],
  travel_daily: [
    'travel',
    'daily_life_household',
    'food_cooking',
    'health_fitness',
  ],
  native_age: [],
};

export const KEY_SNIPPETS_BY_CATEGORY: Record<
  TCuratedPackCategory,
  readonly string[]
> = {
  native_age: ['_age_', 'age_0_', 'age_3_', 'age_6_', 'age_12_', 'age_16_'],
  phrasal_verbs: ['phrasal', 'phrases_get'],
  collocations: ['phrases_do_make', 'phrases_take_have_give', 'polysemy', 'collocation'],
  live_speech: ['live_', 'slang', 'small_talk', 'emotion'],
  media_books: ['movies_', 'books_', 'media_'],
  exams: ['exam'],
  work_it: ['_it_', 'it_essentials', 'work_'],
  travel_daily: ['travel_', 'daily_'],
};

export const LEGACY_TAGS_BY_CATEGORY: Partial<
  Record<TCuratedPackCategory, readonly string[]>
> = {
  live_speech: ['slang'],
  exams: ['students', 'exams'],
  travel_daily: ['daily'],
};

const LEGACY_TAG_MAP: Readonly<Record<string, TCuratedPackCategory>> = {
  students: 'exams',
  exams: 'exams',
  slang: 'live_speech',
  daily: 'travel_daily',
};

const VALID_CURATED_CATEGORIES = new Set<string>([
  'live_speech',
  'phrasal_verbs',
  'collocations',
  'media_books',
  'exams',
  'work_it',
  'travel_daily',
  'native_age',
]);

function matchCategoryByKeySnippet(
  packKey: string,
): TCuratedPackCategory | null {
  const lowerKey = packKey.toLowerCase();
  for (const [category, snippets] of Object.entries(
    KEY_SNIPPETS_BY_CATEGORY,
  ) as Array<[TCuratedPackCategory, readonly string[]]>) {
    if (snippets.some((snippet) => lowerKey.includes(snippet))) {
      return category;
    }
  }
  return null;
}

export function resolvePackCategoryTag(pack: {
  key: string;
  categoryTag?: string | null;
  interest: { key: string };
}): TCuratedPackCategory {
  if (pack.categoryTag && VALID_CURATED_CATEGORIES.has(pack.categoryTag)) {
    return pack.categoryTag as TCuratedPackCategory;
  }

  const byKey = matchCategoryByKeySnippet(pack.key);
  if (byKey) {
    return byKey;
  }

  if (pack.categoryTag && LEGACY_TAG_MAP[pack.categoryTag]) {
    return LEGACY_TAG_MAP[pack.categoryTag];
  }

  for (const [category, interestKeys] of Object.entries(
    INTEREST_KEYS_BY_CATEGORY,
  ) as Array<[TCuratedPackCategory, readonly string[]]>) {
    if (interestKeys.includes(pack.interest.key)) {
      return category;
    }
  }

  return 'travel_daily';
}

export interface CardPackProgressStats {
  addedCount: number;
  excludedCount: number;
}

export interface CardPackUserCardState {
  isExcluded: boolean;
  selfMarkedKnown: boolean;
}

export type CardPackSummaryRow = Prisma.CardPackGetPayload<{
  include: {
    interest: { include: { interestCategory: true } };
    _count: { select: { cardPackCards: true } };
  };
}>;

export type CardPackDetailRow = Prisma.CardPackGetPayload<{
  include: {
    interest: { include: { interestCategory: true } };
    _count: { select: { cardPackCards: true } };
    cardPackCards: {
      include: {
        lexemeMeaning: {
          include: { lexeme: true };
        };
      };
    };
  };
}>;

export interface PublicCardPack
  extends Omit<CardPackSummaryRow, '_count' | 'categoryTag'> {
  wordsCount: number;
  categoryTag: TCuratedPackCategory;
  addedCount: number;
  excludedCount: number;
}

export interface PublicCardPackMeaningCard {
  id: string;
  word: string;
  translation: string;
  partOfSpeech: string;
  cefrLevel: string;
  explanation: string;
  explanationTranslation: string;
  example: string;
  exampleTranslation: string;
  imageUrl: string | null;
  alreadyAdded: boolean;
  isKnown: boolean;
  isExcluded: boolean;
  lexeme: {
    id: string;
    lemma: string;
  };
}

export interface PublicCardPackDetail extends PublicCardPack {
  cards: PublicCardPackMeaningCard[];
}

export function toPublicCardPack(
  pack: CardPackSummaryRow,
  stats?: CardPackProgressStats,
): PublicCardPack {
  const { _count, categoryTag: rawCategoryTag, ...packData } = pack;
  return {
    ...packData,
    categoryTag: resolvePackCategoryTag({
      key: pack.key,
      categoryTag: rawCategoryTag,
      interest: pack.interest,
    }),
    wordsCount: _count.cardPackCards,
    addedCount: stats?.addedCount ?? 0,
    excludedCount: stats?.excludedCount ?? 0,
  };
}

export function toPublicCardPackDetail(
  pack: CardPackDetailRow,
  stateByMeaningId: ReadonlyMap<string, CardPackUserCardState>,
): PublicCardPackDetail {
  const { cardPackCards, ...summary } = pack;
  let addedCount = 0;
  let excludedCount = 0;

  const cards: PublicCardPackMeaningCard[] = cardPackCards.map((item) => {
    const meaning = item.lexemeMeaning;
    const uc = stateByMeaningId.get(meaning.id);
    const alreadyAdded = Boolean(uc && !uc.isExcluded);
    const isKnown = Boolean(uc && !uc.isExcluded && uc.selfMarkedKnown);
    const isExcluded = Boolean(uc && uc.isExcluded);

    if (alreadyAdded) addedCount += 1;
    if (isExcluded) excludedCount += 1;

    return {
      id: meaning.id,
      word: meaning.word,
      translation: meaning.translation,
      partOfSpeech: meaning.partOfSpeech,
      cefrLevel: meaning.cefrLevel,
      explanation: meaning.explanation,
      explanationTranslation: meaning.explanationTranslation,
      example: meaning.example,
      exampleTranslation: meaning.exampleTranslation,
      imageUrl: meaning.imageUrl ?? null,
      alreadyAdded,
      isKnown,
      isExcluded,
      lexeme: {
        id: meaning.lexeme.id,
        lemma: meaning.lexeme.lemma,
      },
    };
  });

  return {
    ...toPublicCardPack(summary, { addedCount, excludedCount }),
    cards,
  };
}
