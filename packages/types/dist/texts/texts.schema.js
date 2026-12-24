"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListTextsQuerySchema = exports.SetTextReactionResponseSchema = exports.TextReactionCountsSchema = exports.ReactionTextBodySchema = exports.FavoriteTextBodySchema = exports.GenerateTextBodySchema = exports.EvaluateStoryOpenAnswerBodySchema = exports.SubmitTextQuizBodySchema = exports.SubmitTextQuizAnswerSchema = exports.TextReactionTypeSchema = exports.StorySchema = exports.StorySlideSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.StorySlideSchema = zod_1.default.object({
    text: zod_1.default.string().max(400),
    index: zod_1.default.number()
});
exports.StorySchema = zod_1.default.object({
    pagesCount: zod_1.default.number(),
    previewImg: zod_1.default.string(),
    usedTargetWords: zod_1.default.array(zod_1.default.string()),
    teaser: zod_1.default.string().max(160),
    slides: zod_1.default.array(exports.StorySlideSchema),
});
exports.TextReactionTypeSchema = zod_1.default.enum([
    "LOVE",
    "USEFUL",
    "TOO_EASY",
    "TOO_HARD",
]);
exports.SubmitTextQuizAnswerSchema = zod_1.default.object({
    questionId: zod_1.default.string().min(1),
    selectedIndex: zod_1.default.number().int().min(0),
});
exports.SubmitTextQuizBodySchema = zod_1.default.object({
    answers: zod_1.default.array(exports.SubmitTextQuizAnswerSchema).min(1),
});
exports.EvaluateStoryOpenAnswerBodySchema = zod_1.default.object({
    answer: zod_1.default.string().trim().min(1).max(2000),
});
exports.GenerateTextBodySchema = zod_1.default.object({
    lexemeMeaningIds: zod_1.default.array(zod_1.default.string().uuid()).min(1).max(20),
    topic: zod_1.default.string().trim().min(1).max(120).optional(),
    level: language_schema_1.CefrLevelSchema.optional(),
});
exports.FavoriteTextBodySchema = zod_1.default.object({
    isFavorite: zod_1.default.boolean().optional(),
});
exports.ReactionTextBodySchema = zod_1.default.object({
    reaction: exports.TextReactionTypeSchema.nullable(),
});
exports.TextReactionCountsSchema = zod_1.default.object({
    LOVE: zod_1.default.number().int().min(0),
    USEFUL: zod_1.default.number().int().min(0),
    TOO_EASY: zod_1.default.number().int().min(0),
    TOO_HARD: zod_1.default.number().int().min(0),
});
exports.SetTextReactionResponseSchema = zod_1.default.object({
    id: zod_1.default.string(),
    reaction: exports.TextReactionTypeSchema.nullable(),
    reactionCounts: exports.TextReactionCountsSchema,
});
exports.ListTextsQuerySchema = zod_1.default.object({
    level: language_schema_1.CefrLevelSchema.optional(),
    languageCode: zod_1.default.string().trim().min(1).max(16),
    favoriteOnly: zod_1.default
        .preprocess((value) => value === true || value === "true" || value === "1", zod_1.default.boolean())
        .optional(),
    cursor: zod_1.default.uuid().optional(),
    limit: zod_1.default.coerce.number().int().min(1).max(50).optional(),
});
