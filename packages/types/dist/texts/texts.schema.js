"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactionTextBodySchema = exports.FavoriteTextBodySchema = exports.GenerateTextBodySchema = exports.SubmitTextQuizBodySchema = exports.SubmitTextQuizAnswerSchema = exports.TextReactionTypeSchema = exports.StorySchema = exports.StorySlideSchema = void 0;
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
