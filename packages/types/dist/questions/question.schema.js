"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListUserAnswersQuerySchema = exports.ListDailyQuestionsQuerySchema = exports.SubmitDailyAnswerBodySchema = exports.LevelEvaluationSchema = exports.CorrectionSchema = exports.TextQuestionResponseSchema = exports.DailyQuestionSchema = exports.TextQuestionSchema = exports.QuizSchema = exports.QuizQuestionSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.QuizQuestionSchema = zod_1.default.object({
    question: zod_1.default.string(),
    options: zod_1.default.array(zod_1.default.string()).length(4),
    correctIdx: zod_1.default.number().int(),
    explanation: zod_1.default.string(),
});
exports.QuizSchema = zod_1.default.object({
    content: zod_1.default.array(exports.QuizQuestionSchema),
});
exports.TextQuestionSchema = zod_1.default.object({
    question: zod_1.default.string(),
    hintWords: zod_1.default.array(zod_1.default.string()),
});
exports.DailyQuestionSchema = exports.TextQuestionSchema.omit({
    hintWords: true,
});
exports.TextQuestionResponseSchema = zod_1.default.object({
    score: zod_1.default.number(),
    comprehensionFeedback: zod_1.default.string(),
    naturalnessFeedback: zod_1.default.string(),
});
exports.CorrectionSchema = zod_1.default.object({
    original: zod_1.default.string(),
    improved: zod_1.default.string(),
    reason: zod_1.default.string(),
});
exports.LevelEvaluationSchema = zod_1.default.object({
    estimatedCefr: language_schema_1.CefrLevelSchema,
    scores: zod_1.default.object({
        vocabulary: zod_1.default.number().min(0).max(100),
        grammar: zod_1.default.number().min(0).max(100),
        naturalness: zod_1.default.number().min(0).max(100),
    }),
    praise: zod_1.default.string(), // Что получилось круто (метод зелёной ручки)
    corrections: zod_1.default.array(exports.CorrectionSchema),
    nativeRewrite: zod_1.default.string(),
});
exports.SubmitDailyAnswerBodySchema = zod_1.default.object({
    questionId: zod_1.default.string().trim().min(1),
    answer: zod_1.default.string().trim().min(1).max(2000),
});
exports.ListDailyQuestionsQuerySchema = zod_1.default.object({
    languageCode: zod_1.default.string().trim().min(1).max(16).optional(),
    cursor: zod_1.default.uuid().optional(),
    limit: zod_1.default.coerce.number().int().min(1).max(50).optional(),
});
exports.ListUserAnswersQuerySchema = zod_1.default.object({
    cursor: zod_1.default.uuid().optional(),
    limit: zod_1.default.coerce.number().int().min(1).max(50).optional(),
});
