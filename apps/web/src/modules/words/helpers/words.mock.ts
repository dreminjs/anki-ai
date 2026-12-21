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

export const QUICK_DEMO_WORDS = ['charge', 'figure out', 'trade-off'] as const;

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
        'Базовый образ charge — «поместить нагрузку»: отсюда и загрузить энергией (телефон), и навесить счёт (плата), и навесить ответственность (быть главным).',
      collocations: [
        { phrase: 'in charge of', translation: 'ответственный за' },
        { phrase: 'free of charge', translation: 'бесплатно' },
        { phrase: 'charge for', translation: 'брать плату за' },
      ],
      usageNote:
        'Плата за услугу — charge, а цена товара на ценнике — price.',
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
        'Образ «вывести фигуру/схему из хаоса»: разобраться в чём-то не за секунду, а немного подумав.',
      collocations: [
        { phrase: 'figure it out', translation: 'разберёмся с этим' },
        { phrase: 'figure out how to', translation: 'понять, как сделать' },
      ],
      usageNote:
        'Разговорнее и живее, чем формальное «understand» или «determine».',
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
        'Буквально «отдать одно в обмен на другое»: ситуация, где выигрыш в одном неизбежно стоит потери в другом.',
      collocations: [
        { phrase: 'make a trade-off', translation: 'пойти на компромисс' },
        { phrase: 'trade-off between', translation: 'баланс между' },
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
