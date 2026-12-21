import type {
  TCheckCardCorrectnessResultDto,
  TPartOfSpeech,
  TWordBreakdown,
  TWordCollocation,
} from 'types';

export interface WordLanguageOption {
  code: string;
  label: string;
  shortLabel: string;
}

export interface CustomMeaningDraft {
  tempId: string;
  word: string;
  translation: string;
  example: string;
  partOfSpeech?: TPartOfSpeech;
}

export interface SaveWordCardItem {
  meaningId?: string;
  word: string;
  translation: string;
  targetLanguageCode: string;
  partOfSpeech?: TPartOfSpeech;
  customExample?: string;
}

export type WordLookupResult = TCheckCardCorrectnessResultDto;
export type WordMeaningOption =
  TCheckCardCorrectnessResultDto['translations'][number];
export type WordBreakdown = TWordBreakdown;
export type WordCollocation = TWordCollocation;

export type UserWordStatus = 'NEW' | 'LEARNING' | 'REVIEW';
export type UserWordStatusFilter = 'ALL' | UserWordStatus;

export interface UserCardExampleItem {
  id: string;
  sentence: string;
  translation?: string | null;
  position: number;
}

export interface UserCardLexemeMeaning {
  id: string;
  word: string;
  translation: string;
  partOfSpeech: TPartOfSpeech;
  cefrLevel?: string | null;
  explanation?: string | null;
  explanationTranslation?: string | null;
  synonyms?: string[];
  example?: string | null;
  exampleTranslation?: string | null;
  imageUrl?: string | null;
}

export interface UserWordCard {
  id: string;
  userLanguageId: string;
  languageId: string;
  lexemeMeaningId?: string | null;
  word: string;
  meaning: string;
  status: UserWordStatus;
  partOfSpeech?: TPartOfSpeech | null;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  language: {
    id: string;
    code: string;
    name: string;
  };
  lexemeMeaning?: UserCardLexemeMeaning | null;
  userCardExamples: UserCardExampleItem[];
}

export interface UserCardsPageResponse {
  items: UserWordCard[];
  nextCursor: string | null;
  hasMore: boolean;
  counts: Record<UserWordStatusFilter, number>;
}
