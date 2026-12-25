import z from "zod";

export const AI_QUEUE = "ai_queue" as const;

export const AI_PATTERNS = {
  STORY_GENERATE: "story.generate",
  CHECK_WORD_CORRECTNESS: "card.word.check-correctness",
  GENERATE_AFFECTIONATE_NAME: "user.name.affectionate",
  EVALUATE_LEVEL: "progress.level.evaluate",
  EVALUATE_LEVEL_BATCH: "progress.level.evaluate-batch",
  REPHRASE_TRANSLATION: "card.translation.rephrase",
  AUDIT_LEXEME: "lexeme.audit",
} as const;

export const GenerateStorySchema = z.object({
  level: z.string(),
  topic: z.string(),
  targetWords: z.array(z.string()),
  sourceFact: z.string().optional(),
});

export type TGenerateStoryDto = z.infer<typeof GenerateStorySchema>;

export const GenerateAffectionateNameSchema = z.object({
  name: z.string().trim().min(1),
  locale: z.string().optional(),
});

export type TGenerateAffectionateNameDto = z.infer<
  typeof GenerateAffectionateNameSchema
>;

export const GenerateAffectionateNameResultSchema = z.object({
  affectionateName: z.string().min(1),
});

export type TGenerateAffectionateNameResult = z.infer<
  typeof GenerateAffectionateNameResultSchema
>;

export const BatchLevelCefrSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

export const EvaluateLevelSchema = z.object({
  userText: z.string().trim().min(1).max(2000),
  nativeLanguage: z.string().trim().min(1).default("Russian"),
  question: z.string().trim().min(1).max(500).optional(),
  targetWords: z.array(z.string().trim().min(1)).max(15).optional(),
  currentLevel: BatchLevelCefrSchema.optional(),
});

export type TEvaluateLevelDto = z.infer<typeof EvaluateLevelSchema>;

export const EvaluateLevelBatchSchema = z.object({
  samples: z.array(z.string().trim().min(1)).min(1).max(10),
  nativeLanguage: z.string().trim().min(1).default("Russian"),
  currentWorkingLevel: BatchLevelCefrSchema,
  vocabEstimate: BatchLevelCefrSchema.nullable().optional(),
  readingEstimate: BatchLevelCefrSchema.nullable().optional(),
  quizAvgScore: z.number().min(0).max(1).nullable().optional(),
});

export type TEvaluateLevelBatchDto = z.infer<typeof EvaluateLevelBatchSchema>;

export const EvaluateLevelBatchResultSchema = z.object({
  estimatedCefr: BatchLevelCefrSchema,
  scores: z.object({
    vocabulary: z.number().min(0).max(100),
    grammar: z.number().min(0).max(100),
    naturalness: z.number().min(0).max(100),
  }),
  verdictSummary: z.string().min(1),
});

export type TEvaluateLevelBatchResult = z.infer<
  typeof EvaluateLevelBatchResultSchema
>;

export const RephraseTranslationSchema = z.object({
  word: z.string().trim().min(1).max(120),
  currentTranslation: z.string().trim().min(1).max(240),
  targetLanguageCode: z.string().trim().min(2).max(16),
  nativeLanguageCode: z.string().trim().min(2).max(16),
  partOfSpeech: z.string().trim().max(32).optional(),
  contextSentence: z.string().trim().max(500).optional(),
  userNote: z.string().trim().max(300).optional(),
});

export type TRephraseTranslationDto = z.infer<typeof RephraseTranslationSchema>;

export const RephraseTranslationResultSchema = z.object({
  shouldUpdate: z.boolean().default(true),
  translation: z.string().trim().min(1),
  note: z.string().trim().optional(),
});

export type TRephraseTranslationResult = z.infer<
  typeof RephraseTranslationResultSchema
>;

export const AuditLexemePartOfSpeechSchema = z.enum([
  "noun",
  "verb",
  "adjective",
  "adverb",
  "phrase",
  "other",
]);

export const AuditLexemeFrequencySchema = z.enum([
  "EVERYDAY",
  "COMMON",
  "RARE",
  "ARCHAIC",
]);

export const AuditLexemeMeaningInputSchema = z.object({
  id: z.string().uuid(),
  word: z.string(),
  translation: z.string(),
  partOfSpeech: AuditLexemePartOfSpeechSchema,
  cefrLevel: BatchLevelCefrSchema,
  explanation: z.string(),
  explanationTranslation: z.string(),
  synonyms: z.array(z.string()),
  example: z.string(),
  exampleTranslation: z.string(),
  ipa: z.string().nullable().optional(),
});

export const AuditLexemeSchema = z.object({
  lemma: z.string().trim().min(1).max(120),
  targetLanguageCode: z.string().trim().min(2).max(16),
  nativeLanguageCode: z.string().trim().min(2).max(16),
  frequency: AuditLexemeFrequencySchema.nullable().optional(),
  detectedIssues: z.array(z.string()).max(20).optional(),
  meanings: z.array(AuditLexemeMeaningInputSchema).min(1).max(12),
});

export type TAuditLexemeDto = z.infer<typeof AuditLexemeSchema>;

export const AuditLexemeMeaningPatchSchema = z.object({
  id: z.string().uuid(),
  word: z.string().trim().min(1).optional(),
  translation: z.string().trim().min(1).optional(),
  partOfSpeech: AuditLexemePartOfSpeechSchema.optional(),
  cefrLevel: BatchLevelCefrSchema.optional(),
  explanation: z.string().trim().min(1).optional(),
  explanationTranslation: z.string().trim().min(1).optional(),
  synonyms: z.array(z.string().trim().min(1)).max(5).optional(),
  example: z.string().trim().min(1).optional(),
  exampleTranslation: z.string().trim().min(1).optional(),
  ipa: z.string().trim().min(1).nullable().optional(),
});

export const AuditLexemeResultSchema = z.object({
  status: z.enum(["ok", "fix"]),
  confidence: z.enum(["high", "medium", "low"]),
  reason: z.string().trim().min(1).max(500),
  frequency: AuditLexemeFrequencySchema.nullable().optional(),
  patches: z.array(AuditLexemeMeaningPatchSchema).default([]),
});

export type TAuditLexemeResult = z.infer<typeof AuditLexemeResultSchema>;


// export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>
