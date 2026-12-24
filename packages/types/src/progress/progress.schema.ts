import z from "zod";
import { CefrLevelSchema } from "../language/language.schema";

export const ProgressQuerySchema = z.object({
  languageCode: z.string().trim().min(1).max(16),
});

export const LevelConfidenceSchema = z.enum([
  "UNVERIFIED",
  "PROVISIONAL",
  "CONFIRMED",
]);

export const ProgressChannelSchema = z.enum([
  "writing",
  "reading",
  "vocabulary",
]);

export const LevelAssessmentKindSchema = z.enum([
  "INITIAL_CALIBRATION",
  "PERIODIC_CHECKPOINT",
  "LEVEL_UP_CHECK",
]);

export const LevelAssessmentSummarySchema = z.object({
  id: z.string(),
  kind: LevelAssessmentKindSchema,
  previousLevel: CefrLevelSchema,
  assessedCefr: CefrLevelSchema,
  confidence: LevelConfidenceSchema,
  activeChannels: z.array(ProgressChannelSchema),
  verdictSummary: z.string(),
  createdAt: z.string(),
});

export const ProgressSkillItemSchema = z.object({
  weightPercent: z.number(),
  baseWeightPercent: z.number(),
  progressPercent: z.number(),
  points: z.number(),
  isActive: z.boolean(),
  passedTextsCount: z.number().optional(),
});

export const ProgressOverviewSchema = z.object({
  currentLevel: CefrLevelSchema,
  targetLevel: CefrLevelSchema,
  assessedLevel: CefrLevelSchema.nullable(),
  levelConfidence: LevelConfidenceSchema,
  isCalibrating: z.boolean(),
  calibrationPercent: z.number(),
  activeChannels: z.array(ProgressChannelSchema),
  levelPoints: z.number(),
  thresholdPoints: z.number(),
  progressPercent: z.number(),
  totalWords: z.number(),
  reviewedWords: z.number(),
  weeklyAddedWords: z.number(),
  streakDays: z.number(),
  streakFreezesLeft: z.number(),
  skills: z.object({
    writing: ProgressSkillItemSchema,
    reading: ProgressSkillItemSchema,
    vocabulary: ProgressSkillItemSchema,
  }),
  verdict: z.string(),
  pendingVerdict: LevelAssessmentSummarySchema.nullable(),
});
