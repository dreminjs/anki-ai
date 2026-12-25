import z from "zod";
export declare const AI_QUEUE: "ai_queue";
export declare const AI_PATTERNS: {
    readonly STORY_GENERATE: "story.generate";
    readonly CHECK_WORD_CORRECTNESS: "card.word.check-correctness";
    readonly GENERATE_AFFECTIONATE_NAME: "user.name.affectionate";
    readonly EVALUATE_LEVEL: "progress.level.evaluate";
    readonly EVALUATE_LEVEL_BATCH: "progress.level.evaluate-batch";
    readonly REPHRASE_TRANSLATION: "card.translation.rephrase";
};
export declare const GenerateStorySchema: z.ZodObject<{
    level: z.ZodString;
    topic: z.ZodString;
    targetWords: z.ZodArray<z.ZodString>;
    sourceFact: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TGenerateStoryDto = z.infer<typeof GenerateStorySchema>;
export declare const GenerateAffectionateNameSchema: z.ZodObject<{
    name: z.ZodString;
    locale: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TGenerateAffectionateNameDto = z.infer<typeof GenerateAffectionateNameSchema>;
export declare const GenerateAffectionateNameResultSchema: z.ZodObject<{
    affectionateName: z.ZodString;
}, z.core.$strip>;
export type TGenerateAffectionateNameResult = z.infer<typeof GenerateAffectionateNameResultSchema>;
export declare const BatchLevelCefrSchema: z.ZodEnum<{
    A1: "A1";
    A2: "A2";
    B1: "B1";
    B2: "B2";
    C1: "C1";
    C2: "C2";
}>;
export declare const EvaluateLevelSchema: z.ZodObject<{
    userText: z.ZodString;
    nativeLanguage: z.ZodDefault<z.ZodString>;
    question: z.ZodOptional<z.ZodString>;
    targetWords: z.ZodOptional<z.ZodArray<z.ZodString>>;
    currentLevel: z.ZodOptional<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>;
}, z.core.$strip>;
export type TEvaluateLevelDto = z.infer<typeof EvaluateLevelSchema>;
export declare const EvaluateLevelBatchSchema: z.ZodObject<{
    samples: z.ZodArray<z.ZodString>;
    nativeLanguage: z.ZodDefault<z.ZodString>;
    currentWorkingLevel: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    vocabEstimate: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>>;
    readingEstimate: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>>;
    quizAvgScore: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, z.core.$strip>;
export type TEvaluateLevelBatchDto = z.infer<typeof EvaluateLevelBatchSchema>;
export declare const EvaluateLevelBatchResultSchema: z.ZodObject<{
    estimatedCefr: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    scores: z.ZodObject<{
        vocabulary: z.ZodNumber;
        grammar: z.ZodNumber;
        naturalness: z.ZodNumber;
    }, z.core.$strip>;
    verdictSummary: z.ZodString;
}, z.core.$strip>;
export type TEvaluateLevelBatchResult = z.infer<typeof EvaluateLevelBatchResultSchema>;
export declare const RephraseTranslationSchema: z.ZodObject<{
    word: z.ZodString;
    currentTranslation: z.ZodString;
    targetLanguageCode: z.ZodString;
    nativeLanguageCode: z.ZodString;
    partOfSpeech: z.ZodOptional<z.ZodString>;
    contextSentence: z.ZodOptional<z.ZodString>;
    userNote: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TRephraseTranslationDto = z.infer<typeof RephraseTranslationSchema>;
export declare const RephraseTranslationResultSchema: z.ZodObject<{
    shouldUpdate: z.ZodDefault<z.ZodBoolean>;
    translation: z.ZodString;
    note: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TRephraseTranslationResult = z.infer<typeof RephraseTranslationResultSchema>;
//# sourceMappingURL=ai.contract.d.ts.map