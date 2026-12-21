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
