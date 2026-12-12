import z from "zod";
export declare const LEXEME_QUEUE: "lexeme_queue";
export declare const LEXEME_PATTERNS: {
    readonly ENRICH_CUSTOM_WORD: "lexeme.enrich-custom-word";
};
export declare const EnrichCustomWordEventSchema: z.ZodObject<{
    userCardId: z.ZodUUID;
    userLanguageId: z.ZodUUID;
    word: z.ZodString;
    userTranslation: z.ZodString;
    targetLanguageCode: z.ZodString;
    nativeLanguageCode: z.ZodString;
}, z.core.$strip>;
export type TEnrichCustomWordEvent = z.infer<typeof EnrichCustomWordEventSchema>;
//# sourceMappingURL=lexeme.contract.d.ts.map