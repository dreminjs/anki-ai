import z from "zod";
import { CefrLevelSchema, PartOfSpeechSchema } from "../language/language.schema";

export const CheckCardCorrectnessSchema = z.object({
  content: z.string(),
  nativeLanguageCode: z.string(),
  targetLanguageCode: z.string()
});

export const WordFrequencySchema = z.enum([
  "EVERYDAY", // Базовая лексика, используется каждый день (A1–B1)
  "COMMON", // Обычное литературное или разговорное слово (B1–B2)
  "RARE", // Редкое, книжное или узкоспециальное (C1–C2)
  "ARCHAIC", // Устаревшее (в живой речи почти не встречается)
]);

export const WordValidationStatusSchema = z.enum(["VALID", "TYPO", "INVALID"]);

export const WordTranslationOptionSchema = z.object({
  translation: z.string(),          // Основной перевод ("Взимать плату" / "Заряжать устройство")
  partOfSpeech: PartOfSpeechSchema, // "verb" | "noun" | ...
  example: z.string(),              // Пример предложения на изучаемом языке
  exampleTranslation: z.string(),   // Перевод примера на nativeLanguageCode
});

export const CheckCardCorrectnessResultSchema = z.object({
  input: z.string(),
  output: z.string().nullable(),    // Исправленное слово (если была опечатка) или очищенный ввод; null при INVALID
  nativeLanguageCode: z.string(),
  targetLanguageCode: z.string(),
  valid: WordValidationStatusSchema,
  lemma: z.string().nullable(),
  frequency: WordFrequencySchema.nullable(),
  cefrLevel: CefrLevelSchema.nullable(),
  translations: z.array(WordTranslationOptionSchema), // Пустой массив при INVALID, 1–4 основных значения при VALID/TYPO
});
