"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLexemeResultSchema = exports.AuditLexemeMeaningPatchSchema = exports.AuditLexemeSchema = exports.AuditLexemeMeaningInputSchema = exports.AuditLexemeFrequencySchema = exports.AuditLexemePartOfSpeechSchema = exports.RephraseTranslationResultSchema = exports.RephraseTranslationSchema = exports.EvaluateLevelBatchResultSchema = exports.EvaluateLevelBatchSchema = exports.EvaluateLevelSchema = exports.BatchLevelCefrSchema = exports.GenerateAffectionateNameResultSchema = exports.GenerateAffectionateNameSchema = exports.GenerateStorySchema = exports.AI_PATTERNS = exports.AI_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.AI_QUEUE = "ai_queue";
exports.AI_PATTERNS = {
    STORY_GENERATE: "story.generate",
    CHECK_WORD_CORRECTNESS: "card.word.check-correctness",
    GENERATE_AFFECTIONATE_NAME: "user.name.affectionate",
    EVALUATE_LEVEL: "progress.level.evaluate",
    EVALUATE_LEVEL_BATCH: "progress.level.evaluate-batch",
    REPHRASE_TRANSLATION: "card.translation.rephrase",
    AUDIT_LEXEME: "lexeme.audit",
};
exports.GenerateStorySchema = zod_1.default.object({
    level: zod_1.default.string(),
    topic: zod_1.default.string(),
    targetWords: zod_1.default.array(zod_1.default.string()),
    sourceFact: zod_1.default.string().optional(),
});
exports.GenerateAffectionateNameSchema = zod_1.default.object({
    name: zod_1.default.string().trim().min(1),
    locale: zod_1.default.string().optional(),
});
exports.GenerateAffectionateNameResultSchema = zod_1.default.object({
    affectionateName: zod_1.default.string().min(1),
});
exports.BatchLevelCefrSchema = zod_1.default.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
exports.EvaluateLevelSchema = zod_1.default.object({
    userText: zod_1.default.string().trim().min(1).max(2000),
    nativeLanguage: zod_1.default.string().trim().min(1).default("Russian"),
    question: zod_1.default.string().trim().min(1).max(500).optional(),
    targetWords: zod_1.default.array(zod_1.default.string().trim().min(1)).max(15).optional(),
    currentLevel: exports.BatchLevelCefrSchema.optional(),
});
exports.EvaluateLevelBatchSchema = zod_1.default.object({
    samples: zod_1.default.array(zod_1.default.string().trim().min(1)).min(1).max(10),
    nativeLanguage: zod_1.default.string().trim().min(1).default("Russian"),
    currentWorkingLevel: exports.BatchLevelCefrSchema,
    vocabEstimate: exports.BatchLevelCefrSchema.nullable().optional(),
    readingEstimate: exports.BatchLevelCefrSchema.nullable().optional(),
    quizAvgScore: zod_1.default.number().min(0).max(1).nullable().optional(),
});
exports.EvaluateLevelBatchResultSchema = zod_1.default.object({
    estimatedCefr: exports.BatchLevelCefrSchema,
    scores: zod_1.default.object({
        vocabulary: zod_1.default.number().min(0).max(100),
        grammar: zod_1.default.number().min(0).max(100),
        naturalness: zod_1.default.number().min(0).max(100),
    }),
    verdictSummary: zod_1.default.string().min(1),
});
exports.RephraseTranslationSchema = zod_1.default.object({
    word: zod_1.default.string().trim().min(1).max(120),
    currentTranslation: zod_1.default.string().trim().min(1).max(240),
    targetLanguageCode: zod_1.default.string().trim().min(2).max(16),
    nativeLanguageCode: zod_1.default.string().trim().min(2).max(16),
    partOfSpeech: zod_1.default.string().trim().max(32).optional(),
    contextSentence: zod_1.default.string().trim().max(500).optional(),
    userNote: zod_1.default.string().trim().max(300).optional(),
});
exports.RephraseTranslationResultSchema = zod_1.default.object({
    shouldUpdate: zod_1.default.boolean().default(true),
    translation: zod_1.default.string().trim().min(1),
    note: zod_1.default.string().trim().optional(),
});
exports.AuditLexemePartOfSpeechSchema = zod_1.default.enum([
    "noun",
    "verb",
    "adjective",
    "adverb",
    "phrase",
    "other",
]);
exports.AuditLexemeFrequencySchema = zod_1.default.enum([
    "EVERYDAY",
    "COMMON",
    "RARE",
    "ARCHAIC",
]);
exports.AuditLexemeMeaningInputSchema = zod_1.default.object({
    id: zod_1.default.string().uuid(),
    word: zod_1.default.string(),
    translation: zod_1.default.string(),
    partOfSpeech: exports.AuditLexemePartOfSpeechSchema,
    cefrLevel: exports.BatchLevelCefrSchema,
    explanation: zod_1.default.string(),
    explanationTranslation: zod_1.default.string(),
    synonyms: zod_1.default.array(zod_1.default.string()),
    example: zod_1.default.string(),
    exampleTranslation: zod_1.default.string(),
    ipa: zod_1.default.string().nullable().optional(),
});
exports.AuditLexemeSchema = zod_1.default.object({
    lemma: zod_1.default.string().trim().min(1).max(120),
    targetLanguageCode: zod_1.default.string().trim().min(2).max(16),
    nativeLanguageCode: zod_1.default.string().trim().min(2).max(16),
    frequency: exports.AuditLexemeFrequencySchema.nullable().optional(),
    detectedIssues: zod_1.default.array(zod_1.default.string()).max(20).optional(),
    meanings: zod_1.default.array(exports.AuditLexemeMeaningInputSchema).min(1).max(12),
});
exports.AuditLexemeMeaningPatchSchema = zod_1.default.object({
    id: zod_1.default.string().uuid(),
    word: zod_1.default.string().trim().min(1).optional(),
    translation: zod_1.default.string().trim().min(1).optional(),
    partOfSpeech: exports.AuditLexemePartOfSpeechSchema.optional(),
    cefrLevel: exports.BatchLevelCefrSchema.optional(),
    explanation: zod_1.default.string().trim().min(1).optional(),
    explanationTranslation: zod_1.default.string().trim().min(1).optional(),
    synonyms: zod_1.default.array(zod_1.default.string().trim().min(1)).max(5).optional(),
    example: zod_1.default.string().trim().min(1).optional(),
    exampleTranslation: zod_1.default.string().trim().min(1).optional(),
    ipa: zod_1.default.string().trim().min(1).nullable().optional(),
});
exports.AuditLexemeResultSchema = zod_1.default.object({
    status: zod_1.default.enum(["ok", "fix"]),
    confidence: zod_1.default.enum(["high", "medium", "low"]),
    reason: zod_1.default.string().trim().min(1).max(500),
    frequency: exports.AuditLexemeFrequencySchema.nullable().optional(),
    patches: zod_1.default.array(exports.AuditLexemeMeaningPatchSchema).default([]),
});
// export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>
