import type {
  WordLanguageOption,
  WordLookupResult,
} from '../models/words.interface';

export const DEFAULT_TARGET_LANGUAGES: WordLanguageOption[] = [
  { code: 'en', label: 'Английский' },
  { code: 'de', label: 'Немецкий' },
  { code: 'es', label: 'Испанский' },
  { code: 'fr', label: 'Французский' },
];

const DEMO_PHRASE_DICT: Record<
  string,
  { translation: string; example: string; level: 'A2' | 'B1' | 'B2' }
> = {
  'figure out': {
    translation: 'разобраться, понять',
    example: 'It took me a while to figure out how this feature works.',
    level: 'B1',
  },
  'trade-off': {
    translation: 'компромисс, баланс плюсов и минусов',
    example: 'Speed vs quality is a classic engineering trade-off.',
    level: 'B2',
  },
  reluctant: {
    translation: 'неохотный, сомневающийся',
    example: 'She was reluctant to change her daily routine at first.',
    level: 'B2',
  },
  'staying in': {
    translation: 'оставаться дома',
    example: 'After a busy week, staying in feels much better than going out.',
    level: 'B1',
  },
  buzzing: {
    translation: 'шумный, оживлённый',
    example: 'I like working in a buzzing café with quiet background noise.',
    level: 'B2',
  },
  'keep up': {
    translation: 'не отставать, поддерживать темп',
    example: 'Short daily sessions help you keep up without burning out.',
    level: 'B1',
  },
};

export function buildFallbackLookupResult(
  rawInput: string,
  targetLanguageCode: string,
  nativeLanguageCode: string,
): WordLookupResult {
  const normalized = rawInput.trim();
  const entry = DEMO_PHRASE_DICT[normalized.toLowerCase()];

  if (!entry) {
    return {
      input: normalized,
      output: normalized,
      nativeLanguageCode,
      targetLanguageCode,
      direction: 'TARGET_TO_NATIVE',
      valid: 'VALID',
      lemma: normalized.toLowerCase(),
      frequency: 'COMMON',
      translations: [],
    };
  }

  return {
    input: normalized,
    output: normalized,
    nativeLanguageCode,
    targetLanguageCode,
    direction: 'TARGET_TO_NATIVE',
    valid: 'VALID',
    lemma: normalized.toLowerCase(),
    frequency: 'COMMON',
    translations: [
      {
        word: normalized,
        translation: entry.translation,
        partOfSpeech: normalized.includes(' ') ? 'phrase' : 'other',
        cefrLevel: entry.level,
        explanation: 'Common everyday usage in context.',
        explanationTranslation: entry.translation,
        synonyms: [],
        example: entry.example,
        exampleTranslation: '',
      },
    ],
  };
}
