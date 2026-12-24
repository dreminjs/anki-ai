"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressOverviewSchema = exports.ProgressSkillItemSchema = exports.LevelAssessmentSummarySchema = exports.LevelAssessmentKindSchema = exports.ProgressChannelSchema = exports.LevelConfidenceSchema = exports.ProgressQuerySchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.ProgressQuerySchema = zod_1.default.object({
    languageCode: zod_1.default.string().trim().min(1).max(16),
});
exports.LevelConfidenceSchema = zod_1.default.enum([
    "UNVERIFIED",
    "PROVISIONAL",
    "CONFIRMED",
]);
exports.ProgressChannelSchema = zod_1.default.enum([
    "writing",
    "reading",
    "vocabulary",
]);
exports.LevelAssessmentKindSchema = zod_1.default.enum([
    "INITIAL_CALIBRATION",
    "PERIODIC_CHECKPOINT",
    "LEVEL_UP_CHECK",
]);
exports.LevelAssessmentSummarySchema = zod_1.default.object({
    id: zod_1.default.string(),
    kind: exports.LevelAssessmentKindSchema,
    previousLevel: language_schema_1.CefrLevelSchema,
    assessedCefr: language_schema_1.CefrLevelSchema,
    confidence: exports.LevelConfidenceSchema,
    activeChannels: zod_1.default.array(exports.ProgressChannelSchema),
    verdictSummary: zod_1.default.string(),
    createdAt: zod_1.default.string(),
});
exports.ProgressSkillItemSchema = zod_1.default.object({
    weightPercent: zod_1.default.number(),
    baseWeightPercent: zod_1.default.number(),
    progressPercent: zod_1.default.number(),
    points: zod_1.default.number(),
    isActive: zod_1.default.boolean(),
    passedTextsCount: zod_1.default.number().optional(),
});
exports.ProgressOverviewSchema = zod_1.default.object({
    currentLevel: language_schema_1.CefrLevelSchema,
    targetLevel: language_schema_1.CefrLevelSchema,
    assessedLevel: language_schema_1.CefrLevelSchema.nullable(),
    levelConfidence: exports.LevelConfidenceSchema,
    isCalibrating: zod_1.default.boolean(),
    calibrationPercent: zod_1.default.number(),
    activeChannels: zod_1.default.array(exports.ProgressChannelSchema),
    levelPoints: zod_1.default.number(),
    thresholdPoints: zod_1.default.number(),
    progressPercent: zod_1.default.number(),
    totalWords: zod_1.default.number(),
    reviewedWords: zod_1.default.number(),
    weeklyAddedWords: zod_1.default.number(),
    streakDays: zod_1.default.number(),
    streakFreezesLeft: zod_1.default.number(),
    skills: zod_1.default.object({
        writing: exports.ProgressSkillItemSchema,
        reading: exports.ProgressSkillItemSchema,
        vocabulary: exports.ProgressSkillItemSchema,
    }),
    verdict: zod_1.default.string(),
    pendingVerdict: exports.LevelAssessmentSummarySchema.nullable(),
});
