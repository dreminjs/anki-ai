import z from "zod";
export declare const CheckCardCorrectnessSchema: z.ZodObject<{
    content: z.ZodString;
    nativeLanguageCode: z.ZodString;
    targetLanguageCode: z.ZodString;
}, z.core.$strip>;
export declare const WordFrequencySchema: z.ZodEnum<{
    EVERYDAY: "EVERYDAY";
    COMMON: "COMMON";
    RARE: "RARE";
    ARCHAIC: "ARCHAIC";
}>;
export declare const WordValidationStatusSchema: z.ZodEnum<{
    VALID: "VALID";
    TYPO: "TYPO";
    INVALID: "INVALID";
}>;
export declare const WordTranslationOptionSchema: z.ZodObject<{
    translation: z.ZodString;
    partOfSpeech: z.ZodEnum<{
        noun: "noun";
        verb: "verb";
        adjective: "adjective";
        adverb: "adverb";
        phrase: "phrase";
        other: "other";
    }>;
    example: z.ZodString;
    exampleTranslation: z.ZodString;
}, z.core.$strip>;
export declare const CheckCardCorrectnessResultSchema: z.ZodObject<{
    input: z.ZodString;
    output: z.ZodNullable<z.ZodString>;
    nativeLanguageCode: z.ZodString;
    targetLanguageCode: z.ZodString;
    valid: z.ZodEnum<{
        VALID: "VALID";
        TYPO: "TYPO";
        INVALID: "INVALID";
    }>;
    lemma: z.ZodNullable<z.ZodString>;
    frequency: z.ZodNullable<z.ZodEnum<{
        EVERYDAY: "EVERYDAY";
        COMMON: "COMMON";
        RARE: "RARE";
        ARCHAIC: "ARCHAIC";
    }>>;
    cefrLevel: z.ZodNullable<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>;
    translations: z.ZodArray<z.ZodObject<{
        translation: z.ZodString;
        partOfSpeech: z.ZodEnum<{
            noun: "noun";
            verb: "verb";
            adjective: "adjective";
            adverb: "adverb";
            phrase: "phrase";
            other: "other";
        }>;
        example: z.ZodString;
        exampleTranslation: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
//# sourceMappingURL=card.schema.d.ts.map