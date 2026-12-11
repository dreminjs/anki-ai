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
//# sourceMappingURL=texts.schema.d.ts.map