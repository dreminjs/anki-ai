"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvaluateLevelBatchResultSchema = exports.EvaluateLevelBatchSchema = exports.EvaluateLevelSchema = exports.BatchLevelCefrSchema = exports.GenerateAffectionateNameResultSchema = exports.GenerateAffectionateNameSchema = exports.GenerateStorySchema = exports.AI_PATTERNS = exports.AI_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.AI_QUEUE = "ai_queue";
exports.AI_PATTERNS = {
    STORY_GENERATE: "story.generate",
    CHECK_WORD_CORRECTNESS: "card.word.check-correctness",
    GENERATE_AFFECTIONATE_NAME: "user.name.affectionate",
    EVALUATE_LEVEL: "progress.level.evaluate",
    EVALUATE_LEVEL_BATCH: "progress.level.evaluate-batch",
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
// export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>
