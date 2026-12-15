import z from "zod";
export declare const AI_QUEUE: "ai_queue";
export declare const AI_PATTERNS: {
    readonly STORY_GENERATE: "story.generate";
    readonly CHECK_WORD_CORRECTNESS: "card.word.check-correctness";
    readonly GENERATE_AFFECTIONATE_NAME: "user.name.affectionate";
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
//# sourceMappingURL=ai.contract.d.ts.map