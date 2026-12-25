import z from "zod";
export declare const WordDirectionSchema: z.ZodEnum<{
    TARGET_TO_NATIVE: "TARGET_TO_NATIVE";
    NATIVE_TO_TARGET: "NATIVE_TO_TARGET";
}>;
export declare const WordInputDirectionSchema: z.ZodEnum<{
    TARGET_TO_NATIVE: "TARGET_TO_NATIVE";
    NATIVE_TO_TARGET: "NATIVE_TO_TARGET";
    AUTO: "AUTO";
}>;
export declare const CheckCardCorrectnessSchema: z.ZodObject<{
    content: z.ZodString;
    nativeLanguageCode: z.ZodString;
    targetLanguageCode: z.ZodString;
    direction: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        TARGET_TO_NATIVE: "TARGET_TO_NATIVE";
        NATIVE_TO_TARGET: "NATIVE_TO_TARGET";
        AUTO: "AUTO";
    }>>>;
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
    id: z.ZodOptional<z.ZodUUID>;
    word: z.ZodString;
    translation: z.ZodString;
    partOfSpeech: z.ZodEnum<{
        noun: "noun";
        verb: "verb";
        adjective: "adjective";
        adverb: "adverb";
        phrase: "phrase";
        other: "other";
    }>;
    cefrLevel: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    explanation: z.ZodString;
    explanationTranslation: z.ZodString;
    synonyms: z.ZodArray<z.ZodString>;
    example: z.ZodString;
    exampleTranslation: z.ZodString;
    inVocabulary: z.ZodOptional<z.ZodBoolean>;
    existingUserCardId: z.ZodOptional<z.ZodNullable<z.ZodUUID>>;
}, z.core.$strip>;
export declare const WordCollocationSchema: z.ZodObject<{
    phrase: z.ZodString;
    translation: z.ZodString;
}, z.core.$strip>;
export declare const WordBreakdownSchema: z.ZodObject<{
    coreIdea: z.ZodString;
    collocations: z.ZodArray<z.ZodObject<{
        phrase: z.ZodString;
        translation: z.ZodString;
    }, z.core.$strip>>;
    usageNote: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
export declare const CheckCardCorrectnessResultSchema: z.ZodObject<{
    input: z.ZodString;
    output: z.ZodNullable<z.ZodString>;
    nativeLanguageCode: z.ZodString;
    targetLanguageCode: z.ZodString;
    direction: z.ZodNullable<z.ZodEnum<{
        TARGET_TO_NATIVE: "TARGET_TO_NATIVE";
        NATIVE_TO_TARGET: "NATIVE_TO_TARGET";
    }>>;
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
    wordBreakdown: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        coreIdea: z.ZodString;
        collocations: z.ZodArray<z.ZodObject<{
            phrase: z.ZodString;
            translation: z.ZodString;
        }, z.core.$strip>>;
        usageNote: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>>;
    translations: z.ZodArray<z.ZodObject<{
        id: z.ZodOptional<z.ZodUUID>;
        word: z.ZodString;
        translation: z.ZodString;
        partOfSpeech: z.ZodEnum<{
            noun: "noun";
            verb: "verb";
            adjective: "adjective";
            adverb: "adverb";
            phrase: "phrase";
            other: "other";
        }>;
        cefrLevel: z.ZodEnum<{
            A1: "A1";
            A2: "A2";
            B1: "B1";
            B2: "B2";
            C1: "C1";
            C2: "C2";
        }>;
        explanation: z.ZodString;
        explanationTranslation: z.ZodString;
        synonyms: z.ZodArray<z.ZodString>;
        example: z.ZodString;
        exampleTranslation: z.ZodString;
        inVocabulary: z.ZodOptional<z.ZodBoolean>;
        existingUserCardId: z.ZodOptional<z.ZodNullable<z.ZodUUID>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const AddCardExampleSchema: z.ZodObject<{
    sentence: z.ZodString;
    translation: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const AddDictionaryCardItemSchema: z.ZodObject<{
    meaningId: z.ZodUUID;
    translation: z.ZodOptional<z.ZodString>;
    examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
        sentence: z.ZodString;
        translation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const AddCustomCardItemSchema: z.ZodObject<{
    word: z.ZodString;
    translation: z.ZodString;
    targetLanguageCode: z.ZodString;
    partOfSpeech: z.ZodOptional<z.ZodEnum<{
        noun: "noun";
        verb: "verb";
        adjective: "adjective";
        adverb: "adverb";
        phrase: "phrase";
        other: "other";
    }>>;
    examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
        sentence: z.ZodString;
        translation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const AddCardItemSchema: z.ZodUnion<readonly [z.ZodObject<{
    meaningId: z.ZodUUID;
    translation: z.ZodOptional<z.ZodString>;
    examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
        sentence: z.ZodString;
        translation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>, z.ZodObject<{
    word: z.ZodString;
    translation: z.ZodString;
    targetLanguageCode: z.ZodString;
    partOfSpeech: z.ZodOptional<z.ZodEnum<{
        noun: "noun";
        verb: "verb";
        adjective: "adjective";
        adverb: "adverb";
        phrase: "phrase";
        other: "other";
    }>>;
    examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
        sentence: z.ZodString;
        translation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>]>;
export declare const AddCardsSchema: z.ZodObject<{
    cards: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        meaningId: z.ZodUUID;
        translation: z.ZodOptional<z.ZodString>;
        examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
            sentence: z.ZodString;
            translation: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
    }, z.core.$strip>, z.ZodObject<{
        word: z.ZodString;
        translation: z.ZodString;
        targetLanguageCode: z.ZodString;
        partOfSpeech: z.ZodOptional<z.ZodEnum<{
            noun: "noun";
            verb: "verb";
            adjective: "adjective";
            adverb: "adverb";
            phrase: "phrase";
            other: "other";
        }>>;
        examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
            sentence: z.ZodString;
            translation: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
    }, z.core.$strip>]>>;
}, z.core.$strip>;
//# sourceMappingURL=card.schema.d.ts.map