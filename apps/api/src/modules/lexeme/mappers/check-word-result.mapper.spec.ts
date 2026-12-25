import { describe, expect, it } from 'vitest';
import {
  CefrLevel,
  PartOfSpeech,
  WordFrequency,
} from '../../../../generated/prisma/enums';
import {
  parseStoredWordBreakdown,
  toCheckWordResult,
  type LexemeWithMeanings,
} from './check-word-result.mapper';

function makeLexeme(
  overrides: Partial<LexemeWithMeanings> = {},
): LexemeWithMeanings {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    lemma: 'make a decision',
    targetLanguageCode: 'en',
    nativeLanguageCode: 'ru',
    frequency: WordFrequency.EVERYDAY,
    meaningsComplete: true,
    wordBreakdown: null,
    auditedAt: null,
    auditVersion: 0,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    meanings: [
      {
        id: '00000000-0000-4000-8000-000000000002',
        lexemeId: '00000000-0000-4000-8000-000000000001',
        word: 'make a decision',
        translation: 'принять решение',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation: 'Choose one option after thinking.',
        explanationTranslation: 'Выбрать один вариант после раздумий.',
        synonyms: ['decide'],
        example: 'We need to make a decision soon.',
        exampleTranslation: 'Нам нужно скоро принять решение.',
        ipa: null,
        audioUrl: null,
        imageUrl: null,
        position: 0,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      },
    ],
    ...overrides,
  };
}

describe('check-word-result.mapper', () => {
  it('parses valid stored wordBreakdown JSON', () => {
    const breakdown = {
      coreIdea: 'Use make when creating a choice or result.',
      collocations: [
        { phrase: 'make a decision', translation: 'принять решение' },
        { phrase: 'make a mistake', translation: 'совершить ошибку' },
      ],
      usageNote: 'Do not say "do a decision".',
    };

    expect(parseStoredWordBreakdown(breakdown)).toEqual(breakdown);
  });

  it('returns null for malformed or missing wordBreakdown JSON', () => {
    expect(parseStoredWordBreakdown(null)).toBeNull();
    expect(parseStoredWordBreakdown('invalid')).toBeNull();
    expect(parseStoredWordBreakdown({ coreIdea: 123 })).toBeNull();
  });

  it('returns stored wordBreakdown from lexeme on cached lookup', () => {
    const storedBreakdown = {
      coreIdea: 'Make focuses on producing an outcome.',
      collocations: [
        { phrase: 'make sense', translation: 'иметь смысл' },
      ],
      usageNote: null,
    };
    const lexeme = makeLexeme({ wordBreakdown: storedBreakdown });

    const result = toCheckWordResult(
      'made a decision',
      lexeme,
      'made a decision',
      'VALID',
    );

    expect(result.wordBreakdown).toEqual(storedBreakdown);
    expect(result.lemma).toBe('make a decision');
    expect(result.translations[0]?.partOfSpeech).toBe(PartOfSpeech.phrase);
  });

  it('prefers explicit wordBreakdown override when provided', () => {
    const storedBreakdown = {
      coreIdea: 'Old idea.',
      collocations: [],
      usageNote: null,
    };
    const freshBreakdown = {
      coreIdea: 'Fresh idea.',
      collocations: [{ phrase: 'do a favor', translation: 'оказать услугу' }],
      usageNote: 'Always use do with favor.',
    };
    const lexeme = makeLexeme({ wordBreakdown: storedBreakdown });

    const result = toCheckWordResult(
      'make a decision',
      lexeme,
      'make a decision',
      'VALID',
      freshBreakdown,
    );

    expect(result.wordBreakdown).toEqual(freshBreakdown);
  });
});
