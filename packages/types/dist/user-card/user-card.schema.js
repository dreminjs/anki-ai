"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportTranslationBodySchema = exports.ListUserCardsQuerySchema = exports.ImportPackCardsBodySchema = exports.AddUserCardsFromPackSchema = exports.CreateUserCardSchema = exports.BatchCreateUserCardReviewsSchema = exports.CreateUserCardReviewSchema = exports.UserCardStatusSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
const swipeDirSchema = zod_1.default.enum(["RIGHT", "LEFT"]);
exports.UserCardStatusSchema = zod_1.default.enum(["NEW", "LEARNING", "REVIEW"]);
exports.CreateUserCardReviewSchema = zod_1.default.object({
    userCardId: zod_1.default.uuid(),
    swipeDir: swipeDirSchema,
    answerMs: zod_1.default.number(),
    clientEventId: zod_1.default.uuid(),
});
exports.BatchCreateUserCardReviewsSchema = zod_1.default.object({
    reviews: zod_1.default.array(exports.CreateUserCardReviewSchema).min(1).max(200),
});
exports.CreateUserCardSchema = zod_1.default.object({
    id: zod_1.default.uuid().optional(),
    word: zod_1.default.string().optional(),
    meaning: zod_1.default.string().optional(),
    example: zod_1.default.string().optional(),
    partOfSpeech: language_schema_1.PartOfSpeechSchema.optional(),
    language: language_schema_1.LanguageSchema.optional(),
    alternativesIds: zod_1.default.array(zod_1.default.string()),
});
exports.AddUserCardsFromPackSchema = zod_1.default.object({
    cardPackId: zod_1.default.uuid(),
    cardsIds: zod_1.default.array(zod_1.default.uuid()).min(1),
});
exports.ImportPackCardsBodySchema = zod_1.default
    .object({
    packId: zod_1.default.uuid(),
    profileId: zod_1.default.uuid().optional(),
    toLearnCardIds: zod_1.default.array(zod_1.default.uuid()).max(200).default([]),
    knownCardIds: zod_1.default.array(zod_1.default.uuid()).max(200).default([]),
    excludedCardIds: zod_1.default.array(zod_1.default.uuid()).max(200).default([]),
})
    .refine((val) => val.toLearnCardIds.length +
    val.knownCardIds.length +
    val.excludedCardIds.length >
    0, { message: "At least one card decision is required" });
exports.ListUserCardsQuerySchema = zod_1.default.object({
    languageCode: zod_1.default.string().trim().min(1).max(16),
    status: exports.UserCardStatusSchema.optional(),
    search: zod_1.default.string().trim().max(120).optional(),
    cursor: zod_1.default.uuid().optional(),
    limit: zod_1.default.coerce.number().int().min(1).max(50).optional(),
});
exports.ReportTranslationBodySchema = zod_1.default.object({
    note: zod_1.default.string().trim().max(300).optional(),
});
