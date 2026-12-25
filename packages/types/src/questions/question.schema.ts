import z from "zod";
import { CefrLevelSchema } from "../language/language.schema";

export const QuizQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctIdx: z.number().int(),
  explanation: z.string(),
});

export const QuizSchema = z.object({
  content: z.array(QuizQuestionSchema),
});

export const TextQuestionSchema = z.object({
  question: z.string(),
  hintWords: z.array(z.string()),
});

export const DailyQuestionSchema = TextQuestionSchema.omit({
  hintWords: true,
});

export const TextQuestionResponseSchema = z.object({
  score: z.number(),
  comprehensionFeedback: z.string(),
  naturalnessFeedback: z.string(),
});

export const CorrectionSchema = z.object({
  original: z.string(),
  improved: z.string(),
  reason: z.string(),
});

export const LevelEvaluationSchema = z.object({
  estimatedCefr: CefrLevelSchema,
  scores: z.object({
    vocabulary: z.number().min(0).max(100),
    grammar: z.number().min(0).max(100),
    naturalness: z.number().min(0).max(100),
  }),
  praise: z.string(), // Что получилось круто (метод зелёной ручки)
  corrections: z.array(CorrectionSchema),
  nativeRewrite: z.string(),
});

export const SubmitDailyAnswerBodySchema = z.object({
  questionId: z.string().trim().min(1),
  answer: z.string().trim().min(1).max(2000),
});

export const ListDailyQuestionsQuerySchema = z.object({
  languageCode: z.string().trim().min(1).max(16).optional(),
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const ListUserAnswersQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});
