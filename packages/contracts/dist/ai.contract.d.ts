import z from "zod";
export declare const AI_QUEUE: "ai_queue";
export declare const AI_PATTERNS: {
    readonly STORY_GENERATE: "story.generate";
    readonly CHECK_WORD_CORRECTNESS: "card.word.check-correctness";
};
export declare const GenerateStorySchema: z.ZodObject<{
    level: z.ZodString;
    topic: z.ZodString;
    targetWords: z.ZodArray<z.ZodString>;
    sourceFact: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TGenerateStoryDto = z.infer<typeof GenerateStorySchema>;
//# sourceMappingURL=ai.contract.d.ts.map