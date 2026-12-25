import z from "zod";
export declare const QuizQuestionSchema: z.ZodObject<{
    question: z.ZodString;
    options: z.ZodArray<z.ZodString>;
    correctIdx: z.ZodNumber;
    explanation: z.ZodString;
}, z.core.$strip>;
export declare const QuizSchema: z.ZodObject<{
    content: z.ZodArray<z.ZodObject<{
        question: z.ZodString;
        options: z.ZodArray<z.ZodString>;
        correctIdx: z.ZodNumber;
        explanation: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const TextQuestionSchema: z.ZodObject<{
    question: z.ZodString;
    hintWords: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const DailyQuestionSchema: z.ZodObject<{
    question: z.ZodString;
}, z.core.$strip>;
export declare const TextQuestionResponseSchema: z.ZodObject<{
    score: z.ZodNumber;
    comprehensionFeedback: z.ZodString;
    naturalnessFeedback: z.ZodString;
}, z.core.$strip>;
export declare const CorrectionSchema: z.ZodObject<{
    original: z.ZodString;
    improved: z.ZodString;
    reason: z.ZodString;
}, z.core.$strip>;
export declare const LevelEvaluationSchema: z.ZodObject<{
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
    praise: z.ZodString;
    corrections: z.ZodArray<z.ZodObject<{
        original: z.ZodString;
        improved: z.ZodString;
        reason: z.ZodString;
    }, z.core.$strip>>;
    nativeRewrite: z.ZodString;
}, z.core.$strip>;
export declare const SubmitDailyAnswerBodySchema: z.ZodObject<{
    questionId: z.ZodString;
    answer: z.ZodString;
}, z.core.$strip>;
export declare const ListDailyQuestionsQuerySchema: z.ZodObject<{
    languageCode: z.ZodOptional<z.ZodString>;
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const ListUserAnswersQuerySchema: z.ZodObject<{
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
//# sourceMappingURL=question.schema.d.ts.map