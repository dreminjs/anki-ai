import type { TCardPackSortBy, TCuratedPackCategory } from 'types';
import type { InterestWithCategory } from '../../interests';

export type CardPackLocalizedName = Record<string, string>;

export type CardPackLevelFilter = 'ALL' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type CuratedPackCategoryFilter = 'ALL' | TCuratedPackCategory;

export interface CuratedPackShelfGroup {
  category: TCuratedPackCategory;
  packs: CardPackItem[];
}

export interface CardPackItem {
  id: string;
  key: string;
  level: string;
  name: CardPackLocalizedName;
  interestId: string;
  languageId: string;
  wordsCount: number;
  coverUrl?: string | null;
  categoryTag?: TCuratedPackCategory;
  addedCount?: number;
  excludedCount?: number;
  interest: InterestWithCategory;
}

export interface CardPacksPageResponse {
  items: CardPackItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface CardPackMeaningCard {
  id: string;
  word?: string;
  translation: string;
  partOfSpeech: string | null;
  cefrLevel: string | null;
  explanation: string | null;
  explanationTranslation: string | null;
  example?: string | null;
  exampleTranslation?: string | null;
  imageUrl?: string | null;
  examples?: unknown;
  alreadyAdded?: boolean;
  isKnown?: boolean;
  isExcluded?: boolean;
  lexeme: {
    id: string;
    lemma: string;
  };
}

export interface CardPackDetail extends CardPackItem {
  cards: CardPackMeaningCard[];
}

export interface GetCardPacksParams {
  interestId?: string;
  interestIds?: string[];
  interestCategoryId?: string;
  category?: TCuratedPackCategory;
  profileId?: string;
  languageId?: string;
  languageCode?: string;
  level?: string;
  sortBy?: TCardPackSortBy;
  cursor?: string;
  limit?: number;
}

export interface CardPacksState {
  selectedPackIds: string[];
  selectedCardIds: string[];
  excludedCardIds: string[];
  addPackId: (packId: string) => void;
  removePackId: (packId: string) => void;
  togglePackId: (packId: string, packCardIds?: string[]) => void;
  setSelectedPackIds: (packIds: string[]) => void;
  addCardIds: (cardIds: string[]) => void;
  removeCardId: (cardId: string) => void;
  toggleCardId: (cardId: string) => void;
  togglePackCard: (cardId: string, isPackSelected: boolean) => void;
  setSelectedCardIds: (cardIds: string[]) => void;
  resetCardPacks: () => void;
}
