import type {
  TCheckCardCorrectnessResultDto,
  TPartOfSpeech,
} from 'types';

export interface WordLanguageOption {
  code: string;
  label: string;
}

export interface AddWordFormValues {
  targetLanguageCode: string;
  word: string;
  translation: string;
  example: string;
  selectedMeaningId?: string;
  partOfSpeech?: TPartOfSpeech;
}

export type WordLookupResult = TCheckCardCorrectnessResultDto;
export type WordMeaningOption =
  TCheckCardCorrectnessResultDto['translations'][number];
