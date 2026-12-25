"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddCardsSchema = exports.AddCardItemSchema = exports.AddCustomCardItemSchema = exports.AddDictionaryCardItemSchema = exports.AddCardExampleSchema = exports.CheckCardCorrectnessResultSchema = exports.WordBreakdownSchema = exports.WordCollocationSchema = exports.WordTranslationOptionSchema = exports.WordValidationStatusSchema = exports.WordFrequencySchema = exports.CheckCardCorrectnessSchema = exports.WordInputDirectionSchema = exports.WordDirectionSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.WordDirectionSchema = zod_1.default.enum([
    "TARGET_TO_NATIVE",
    "NATIVE_TO_TARGET",
]);
exports.WordInputDirectionSchema = zod_1.default.enum([
    "AUTO",
    "TARGET_TO_NATIVE",
    "NATIVE_TO_TARGET",
]);
exports.CheckCardCorrectnessSchema = zod_1.default.object({
    content: zod_1.default.string(),
    nativeLanguageCode: zod_1.default.string(),
    targetLanguageCode: zod_1.default.string(),
    direction: exports.WordInputDirectionSchema.optional().default("AUTO"),
});
exports.WordFrequencySchema = zod_1.default.enum([
    "EVERYDAY", // Базовая лексика, используется каждый день (A1–B1)
    "COMMON", // Обычное литературное или разговорное слово (B1–B2)
    "RARE", // Редкое, книжное или узкоспециальное (C1–C2)
    "ARCHAIC", // Устаревшее (в живой речи почти не встречается)
]);
exports.WordValidationStatusSchema = zod_1.default.enum(["VALID", "TYPO", "INVALID"]);
exports.WordTranslationOptionSchema = zod_1.default.object({
    id: zod_1.default.uuid().optional(), // id LexemeMeaning в БД (есть, если значение сохранено в словаре) — используется для добавления карточки
    word: zod_1.default.string(), // Слово/фраза на изучаемом языке (targetLanguageCode), например "charge" или "castle"
    translation: zod_1.default.string(), // Основной перевод на nativeLanguageCode ("Взимать плату" / "Заряжать устройство")
    partOfSpeech: language_schema_1.PartOfSpeechSchema, // "verb" | "noun" | ...
    cefrLevel: language_schema_1.CefrLevelSchema, // "A1" | "A2" | "B1" | "B2" | "C1" | "C2"
    explanation: zod_1.default.string(), // Краткое объяснение значения, оттенка и контекста использования на targetLanguageCode
    explanationTranslation: zod_1.default.string(), // Перевод объяснения на nativeLanguageCode
    synonyms: zod_1.default.array(zod_1.default.string()), // 0–3 частых синонима для этого значения на targetLanguageCode
    example: zod_1.default.string(), // Пример предложения на изучаемом языке
    exampleTranslation: zod_1.default.string(), // Перевод примера на nativeLanguageCode
    inVocabulary: zod_1.default.boolean().optional(),
    existingUserCardId: zod_1.default.uuid().nullable().optional(),
});
exports.WordCollocationSchema = zod_1.default.object({
    phrase: zod_1.default.string(),
    translation: zod_1.default.string(),
});
exports.WordBreakdownSchema = zod_1.default.object({
    coreIdea: zod_1.default.string(),
    collocations: zod_1.default.array(exports.WordCollocationSchema).max(4),
    usageNote: zod_1.default.string().nullable(),
});
exports.CheckCardCorrectnessResultSchema = zod_1.default.object({
    input: zod_1.default.string(),
    output: zod_1.default.string().nullable(), // Исправленное слово (если была опечатка) или очищенный ввод; null при INVALID
    nativeLanguageCode: zod_1.default.string(),
    targetLanguageCode: zod_1.default.string(),
    direction: exports.WordDirectionSchema.nullable(), // Определённое/использованное направление перевода; null при INVALID
    valid: exports.WordValidationStatusSchema,
    lemma: zod_1.default.string().nullable(),
    frequency: exports.WordFrequencySchema.nullable(),
    wordBreakdown: exports.WordBreakdownSchema.nullable().optional(),
    translations: zod_1.default.array(exports.WordTranslationOptionSchema), // Пустой массив при INVALID, 1–4 основных значения при VALID/TYPO
});
exports.AddCardExampleSchema = zod_1.default.object({
    sentence: zod_1.default.string().trim().min(1),
    translation: zod_1.default.string().trim().min(1).optional(),
});
exports.AddDictionaryCardItemSchema = zod_1.default.object({
    meaningId: zod_1.default.uuid(),
    translation: zod_1.default.string().trim().min(1).optional(),
    examples: zod_1.default.array(exports.AddCardExampleSchema).max(10).optional(),
});
exports.AddCustomCardItemSchema = zod_1.default.object({
    word: zod_1.default.string().trim().min(1),
    translation: zod_1.default.string().trim().min(1),
    targetLanguageCode: zod_1.default.string().trim().min(2),
    partOfSpeech: language_schema_1.PartOfSpeechSchema.optional(),
    examples: zod_1.default.array(exports.AddCardExampleSchema).max(10).optional(),
});
exports.AddCardItemSchema = zod_1.default.union([
    exports.AddDictionaryCardItemSchema,
    exports.AddCustomCardItemSchema,
]);
exports.AddCardsSchema = zod_1.default.object({
    cards: zod_1.default.array(exports.AddCardItemSchema).min(1).max(20),
});
