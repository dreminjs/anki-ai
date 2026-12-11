import z from "zod";
export declare const LanguageSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
export declare const CefrLevelSchema: z.ZodEnum<{
    A1: "A1";
    A2: "A2";
    B1: "B1";
    B2: "B2";
    C1: "C1";
    C2: "C2";
}>;
export declare const PartOfSpeechSchema: z.ZodEnum<{
    noun: "noun";
    verb: "verb";
    adjective: "adjective";
    adverb: "adverb";
    phrase: "phrase";
    other: "other";
}>;
//# sourceMappingURL=language.schema.d.ts.map