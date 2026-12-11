"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckCardCorrectnessResultSchema = exports.WordTranslationOptionSchema = exports.WordValidationStatusSchema = exports.WordFrequencySchema = exports.CheckCardCorrectnessSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.CheckCardCorrectnessSchema = zod_1.default.object({
    content: zod_1.default.string(),
    nativeLanguageCode: zod_1.default.string(),
    targetLanguageCode: zod_1.default.string()
});
exports.WordFrequencySchema = zod_1.default.enum([
    "EVERYDAY", // Базовая лексика, используется каждый день (A1–B1)
    "COMMON", // Обычное литературное или разговорное слово (B1–B2)
    "RARE", // Редкое, книжное или узкоспециальное (C1–C2)
    "ARCHAIC", // Устаревшее (в живой речи почти не встречается)
]);
exports.WordValidationStatusSchema = zod_1.default.enum(["VALID", "TYPO", "INVALID"]);
exports.WordTranslationOptionSchema = zod_1.default.object({
    translation: zod_1.default.string(), // Основной перевод ("Взимать плату" / "Заряжать устройство")
    partOfSpeech: language_schema_1.PartOfSpeechSchema, // "verb" | "noun" | ...
    example: zod_1.default.string(), // Пример предложения на изучаемом языке
    exampleTranslation: zod_1.default.string(), // Перевод примера на nativeLanguageCode
});
exports.CheckCardCorrectnessResultSchema = zod_1.default.object({
    input: zod_1.default.string(),
    output: zod_1.default.string().nullable(), // Исправленное слово (если была опечатка) или очищенный ввод; null при INVALID
    nativeLanguageCode: zod_1.default.string(),
    targetLanguageCode: zod_1.default.string(),
    valid: exports.WordValidationStatusSchema,
    lemma: zod_1.default.string().nullable(),
    frequency: exports.WordFrequencySchema.nullable(),
    cefrLevel: language_schema_1.CefrLevelSchema.nullable(),
    translations: zod_1.default.array(exports.WordTranslationOptionSchema), // Пустой массив при INVALID, 1–4 основных значения при VALID/TYPO
});
