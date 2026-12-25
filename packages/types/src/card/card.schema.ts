import z from "zod";
import { CefrLevelSchema, PartOfSpeechSchema } from "../language/language.schema";

export const WordDirectionSchema = z.enum([
  "TARGET_TO_NATIVE",
  "NATIVE_TO_TARGET",
]);

export const WordInputDirectionSchema = z.enum([
  "AUTO",
  "TARGET_TO_NATIVE",
  "NATIVE_TO_TARGET",
]);

export const CheckCardCorrectnessSchema = z.object({
  content: z.string(),
  nativeLanguageCode: z.string(),
  targetLanguageCode: z.string(),
  direction: WordInputDirectionSchema.optional().default("AUTO"),
});

export const WordFrequencySchema = z.enum([
  "EVERYDAY", // Базовая лексика, используется каждый день (A1–B1)
  "COMMON", // Обычное литературное или разговорное слово (B1–B2)
  "RARE", // Редкое, книжное или узкоспециальное (C1–C2)
  "ARCHAIC", // Устаревшее (в живой речи почти не встречается)
]);

export const WordValidationStatusSchema = z.enum(["VALID", "TYPO", "INVALID"]);

export const WordTranslationOptionSchema = z.object({
  id: z.uuid().optional(),             // id LexemeMeaning в БД (есть, если значение сохранено в словаре) — используется для добавления карточки
  word: z.string(),                    // Слово/фраза на изучаемом языке (targetLanguageCode), например "charge" или "castle"
  translation: z.string(),             // Основной перевод на nativeLanguageCode ("Взимать плату" / "Заряжать устройство")
  partOfSpeech: PartOfSpeechSchema,    // "verb" | "noun" | ...
  cefrLevel: CefrLevelSchema,          // "A1" | "A2" | "B1" | "B2" | "C1" | "C2"
  explanation: z.string(),             // Краткое объяснение значения, оттенка и контекста использования на targetLanguageCode
  explanationTranslation: z.string(),  // Перевод объяснения на nativeLanguageCode
  synonyms: z.array(z.string()),       // 0–3 частых синонима для этого значения на targetLanguageCode
  example: z.string(),                 // Пример предложения на изучаемом языке
  exampleTranslation: z.string(),      // Перевод примера на nativeLanguageCode
  inVocabulary: z.boolean().optional(),
  existingUserCardId: z.uuid().nullable().optional(),
});

export const WordCollocationSchema = z.object({
  phrase: z.string(),
  translation: z.string(),
});

export const WordBreakdownSchema = z.object({
  coreIdea: z.string(),
  collocations: z.array(WordCollocationSchema).max(4),
  usageNote: z.string().nullable(),
});

export const CheckCardCorrectnessResultSchema = z.object({
  input: z.string(),
  output: z.string().nullable(),       // Исправленное слово (если была опечатка) или очищенный ввод; null при INVALID
  nativeLanguageCode: z.string(),
  targetLanguageCode: z.string(),
  direction: WordDirectionSchema.nullable(), // Определённое/использованное направление перевода; null при INVALID
  valid: WordValidationStatusSchema,
  lemma: z.string().nullable(),
  frequency: WordFrequencySchema.nullable(),
  wordBreakdown: WordBreakdownSchema.nullable().optional(),
  translations: z.array(WordTranslationOptionSchema), // Пустой массив при INVALID, 1–4 основных значения при VALID/TYPO
});

export const AddCardExampleSchema = z.object({
  sentence: z.string().trim().min(1),
  translation: z.string().trim().min(1).optional(),
});

export const AddDictionaryCardItemSchema = z.object({
  meaningId: z.uuid(),
  translation: z.string().trim().min(1).optional(),
  examples: z.array(AddCardExampleSchema).max(10).optional(),
});

export const AddCustomCardItemSchema = z.object({
  word: z.string().trim().min(1),
  translation: z.string().trim().min(1),
  targetLanguageCode: z.string().trim().min(2),
  partOfSpeech: PartOfSpeechSchema.optional(),
  examples: z.array(AddCardExampleSchema).max(10).optional(),
});

export const AddCardItemSchema = z.union([
  AddDictionaryCardItemSchema,
  AddCustomCardItemSchema,
]);

export const AddCardsSchema = z.object({
  cards: z.array(AddCardItemSchema).min(1).max(20),
});

