import {
  WordBreakdownSchema,
  type TCheckCardCorrectnessResultDto,
  type TWordBreakdown,
} from 'types';
import type { LexemeRepository } from '../lexeme.repository';

export type LexemeWithMeanings = NonNullable<
  Awaited<ReturnType<LexemeRepository['findByLemma']>>
>;

export function parseStoredWordBreakdown(raw: unknown): TWordBreakdown | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const parsed = WordBreakdownSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export const toCheckWordResult = (
  input: string,
  lexeme: LexemeWithMeanings,
  output: string,
  valid: 'VALID' | 'TYPO',
  wordBreakdown?: TWordBreakdown | null,
): TCheckCardCorrectnessResultDto => ({
  input,
  output,
  valid,
  direction: 'TARGET_TO_NATIVE',
  nativeLanguageCode: lexeme.nativeLanguageCode,
  targetLanguageCode: lexeme.targetLanguageCode,
  lemma: lexeme.lemma,
  frequency: lexeme.frequency,
  wordBreakdown:
    wordBreakdown ?? parseStoredWordBreakdown(lexeme.wordBreakdown),
  translations: lexeme.meanings.map((meaning) => ({
    id: meaning.id,
    word: meaning.word,
    translation: meaning.translation,
    partOfSpeech: meaning.partOfSpeech,
    cefrLevel: meaning.cefrLevel,
    explanation: meaning.explanation,
    explanationTranslation: meaning.explanationTranslation,
    synonyms: meaning.synonyms,
    example: meaning.example,
    exampleTranslation: meaning.exampleTranslation,
  })),
});
