/**
 * Local fallback/demo helpers for the `words` module.
 *
 * IMPORTANT: Do NOT call `buildFallbackLookupResult` on the initial lookup
 * request — the first request must always go to the real API (`POST /cards/check-word`).
 * Use these helpers only as an offline/error fallback or for local UI defaults
 * (`DEFAULT_TARGET_LANGUAGES`, `buildCustomExampleSuggestion`).
 */
import type {
  WordLanguageOption,
  WordLookupResult,
} from '../models/words.interface';

export const DEFAULT_TARGET_LANGUAGES: WordLanguageOption[] = [
  { code: 'en', label: 'Английский', shortLabel: 'EN' },
  { code: 'de', label: 'Немецкий', shortLabel: 'DE' },
  { code: 'es', label: 'Испанский', shortLabel: 'ES' },
  { code: 'fr', label: 'Французский', shortLabel: 'FR' },
];


const DEMO_LOOKUP_MAP: Record<
  string,
  Omit<WordLookupResult, 'input' | 'nativeLanguageCode' | 'targetLanguageCode'>
> = {
  charge: {
    output: 'charge',
    direction: 'TARGET_TO_NATIVE',
    valid: 'VALID',
    lemma: 'charge',
    frequency: 'EVERYDAY',
    wordBreakdown: {
      coreIdea:
        'Core image: putting a load on something — power into a battery, a fee onto a bill, or responsibility onto a person.',
      collocations: [
        { phrase: 'in charge of', translation: 'responsible for' },
        { phrase: 'free of charge', translation: 'at no cost' },
        { phrase: 'charge for', translation: 'ask money for' },
      ],
      usageNote:
        'Use "charge" for a service fee, and "price" for a product tag.',
    },
    translations: [
      {
        word: 'charge',
        translation: 'Заряжать устройство',
        partOfSpeech: 'verb',
        cefrLevel: 'A2',
        explanation: 'Supply electrical power to a battery or device.',
        explanationTranslation: 'Пополнять заряд батареи или гаджета.',
        synonyms: ['power up', 'recharge'],
        example: "Don't forget to charge your phone overnight.",
        exampleTranslation: 'Не забудь поставить телефон на зарядку на ночь.',
      },
      {
        word: 'charge',
        translation: 'Взимать плату, брать деньги',
        partOfSpeech: 'verb',
        cefrLevel: 'B1',
        explanation: 'Ask for an amount of money for a service or delivery.',
        explanationTranslation: 'О цене за услугу, подписку или доставку.',
        synonyms: ['bill', 'ask for'],
        example: 'Do they charge extra for late check-out?',
        exampleTranslation: 'Они берут доплату за поздний выезд?',
      },
      {
        word: 'charge',
        translation: 'Обвинение',
        partOfSpeech: 'noun',
        cefrLevel: 'B2',
        explanation: 'A formal accusation of a crime or wrongdoing.',
        explanationTranslation: 'Официальное обвинение в суде или расследовании.',
        synonyms: ['accusation'],
        example: 'He denied the charge in court.',
        exampleTranslation: 'Он отрицал обвинение в суде.',
      },
    ],
  },
  'figure out': {
    output: 'figure out',
    direction: 'TARGET_TO_NATIVE',
    valid: 'VALID',
    lemma: 'figure out',
    frequency: 'EVERYDAY',
    wordBreakdown: {
      coreIdea:
        'Think of pulling a clear shape out of a mess — understanding or solving something after thinking.',
      collocations: [
        { phrase: 'figure it out', translation: 'solve it' },
        { phrase: 'figure out how to', translation: 'learn how to' },
      ],
      usageNote: 'More natural and conversational than "determine".',
    },
    translations: [
      {
        word: 'figure out',
        translation: 'Разобраться, понять',
        partOfSpeech: 'phrase',
        cefrLevel: 'B1',
        explanation: 'Understand or solve something after thinking about it.',
        explanationTranslation: 'Найти решение или понять, как что-то устроено.',
        synonyms: ['work out', 'solve'],
        example: 'It took me an hour to figure out why the layout shifted.',
        exampleTranslation: 'Мне понадобился час, чтобы понять, почему съехала вёрстка.',
      },
    ],
  },
  'trade-off': {
    output: 'trade-off',
    direction: 'TARGET_TO_NATIVE',
    valid: 'VALID',
    lemma: 'trade-off',
    frequency: 'COMMON',
    wordBreakdown: {
      coreIdea:
        'Giving up one advantage in order to gain another — two good things that cannot both be maxed out.',
      collocations: [
        { phrase: 'make a trade-off', translation: 'accept a compromise' },
        { phrase: 'trade-off between', translation: 'balance between' },
      ],
      usageNote: null,
    },
    translations: [
      {
        word: 'trade-off',
        translation: 'Компромисс, баланс плюсов и минусов',
        partOfSpeech: 'noun',
        cefrLevel: 'B2',
        explanation: 'A balance achieved between two desirable but incompatible features.',
        explanationTranslation: 'Вынужденный обмен одного преимущества на другое.',
        synonyms: ['compromise', 'balance'],
        example: 'Speed vs quality is a classic engineering trade-off.',
        exampleTranslation: 'Скорость против качества — классический инженерный компромисс.',
      },
    ],
  },
};

export function buildFallbackLookupResult(
  rawInput: string,
  targetLanguageCode: string,
  nativeLanguageCode: string,
): WordLookupResult {
  const normalized = rawInput.trim();
  const entry = DEMO_LOOKUP_MAP[normalized.toLowerCase()];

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
      wordBreakdown: null,
      translations: [],
    };
  }

  return {
    input: normalized,
    nativeLanguageCode,
    targetLanguageCode,
    ...entry,
  };
}

export function buildCustomExampleSuggestion(
  word: string,
  translation: string,
): string {
  const lowerWord = word.trim().toLowerCase();
  const lowerTr = translation.trim().toLowerCase();

  if (
    lowerWord === 'charge' &&
    (lowerTr.includes('атак') || lowerTr.includes('натиск'))
  ) {
    return 'The cavalry led a sudden charge across the field.';
  }

  if (lowerWord === 'charge' && lowerTr.includes('ответствен')) {
    return 'She is in charge of the mobile product roadmap.';
  }

  return `I tried using "${word.trim()}" naturally in a conversation today.`;
}
