import z from "zod";
export declare const StorySlideSchema: z.ZodObject<{
    text: z.ZodString;
    index: z.ZodNumber;
}, z.core.$strip>;
export declare const StorySchema: z.ZodObject<{
    pagesCount: z.ZodNumber;
    previewImg: z.ZodString;
    usedTargetWords: z.ZodArray<z.ZodString>;
    teaser: z.ZodString;
    slides: z.ZodArray<z.ZodObject<{
        text: z.ZodString;
        index: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const TextReactionTypeSchema: z.ZodEnum<{
    LOVE: "LOVE";
    USEFUL: "USEFUL";
    TOO_EASY: "TOO_EASY";
    TOO_HARD: "TOO_HARD";
}>;
export declare const SubmitTextQuizAnswerSchema: z.ZodObject<{
    questionId: z.ZodString;
    selectedIndex: z.ZodNumber;
}, z.core.$strip>;
export declare const SubmitTextQuizBodySchema: z.ZodObject<{
    answers: z.ZodArray<z.ZodObject<{
        questionId: z.ZodString;
        selectedIndex: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const GenerateTextBodySchema: z.ZodObject<{
    lexemeMeaningIds: z.ZodArray<z.ZodString>;
    topic: z.ZodOptional<z.ZodString>;
    level: z.ZodOptional<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>;
}, z.core.$strip>;
export declare const FavoriteTextBodySchema: z.ZodObject<{
    isFavorite: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const ReactionTextBodySchema: z.ZodObject<{
    reaction: z.ZodNullable<z.ZodEnum<{
        LOVE: "LOVE";
        USEFUL: "USEFUL";
        TOO_EASY: "TOO_EASY";
        TOO_HARD: "TOO_HARD";
    }>>;
}, z.core.$strip>;
//# sourceMappingURL=texts.schema.d.ts.map