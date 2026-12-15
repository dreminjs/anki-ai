import type { InterestWithCategory } from '../../interests';

export type CardPackLocalizedName = Record<string, string>;

export interface CardPackItem {
  id: string;
  key: string;
  level: string;
  name: CardPackLocalizedName;
  interestId: string;
  languageId: string;
  wordsCount: number;
  interest: InterestWithCategory;
}

export interface GetCardPacksParams {
  interestId?: string;
  interestIds?: string[];
  cursor?: string;
  limit?: number;
}

export interface CardPacksState {
  selectedPackIds: string[];
  selectedCardIds: string[];
  addPackId: (packId: string) => void;
  removePackId: (packId: string) => void;
  togglePackId: (packId: string) => void;
  setSelectedPackIds: (packIds: string[]) => void;
  addCardIds: (cardIds: string[]) => void;
  removeCardId: (cardId: string) => void;
  toggleCardId: (cardId: string) => void;
  setSelectedCardIds: (cardIds: string[]) => void;
  resetCardPacks: () => void;
}
