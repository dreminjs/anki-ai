import z from "zod";
export declare const UserCardStatusSchema: z.ZodEnum<{
    NEW: "NEW";
    LEARNING: "LEARNING";
    REVIEW: "REVIEW";
}>;
export declare const CreateUserCardReviewSchema: z.ZodObject<{
    userCardId: z.ZodUUID;
    swipeDir: z.ZodEnum<{
        RIGHT: "RIGHT";
        LEFT: "LEFT";
    }>;
    answerMs: z.ZodNumber;
    clientEventId: z.ZodUUID;
}, z.core.$strip>;
export declare const BatchCreateUserCardReviewsSchema: z.ZodObject<{
    reviews: z.ZodArray<z.ZodObject<{
        userCardId: z.ZodUUID;
        swipeDir: z.ZodEnum<{
            RIGHT: "RIGHT";
            LEFT: "LEFT";
        }>;
        answerMs: z.ZodNumber;
        clientEventId: z.ZodUUID;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const CreateUserCardSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodUUID>;
    word: z.ZodOptional<z.ZodString>;
    meaning: z.ZodOptional<z.ZodString>;
    example: z.ZodOptional<z.ZodString>;
    partOfSpeech: z.ZodOptional<z.ZodEnum<{
        noun: "noun";
        verb: "verb";
        adjective: "adjective";
        adverb: "adverb";
        phrase: "phrase";
        other: "other";
    }>>;
    language: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>;
    alternativesIds: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const AddUserCardsFromPackSchema: z.ZodObject<{
    cardPackId: z.ZodUUID;
    cardsIds: z.ZodArray<z.ZodUUID>;
}, z.core.$strip>;
export declare const ImportPackCardsBodySchema: z.ZodObject<{
    packId: z.ZodUUID;
    profileId: z.ZodOptional<z.ZodUUID>;
    toLearnCardIds: z.ZodDefault<z.ZodArray<z.ZodUUID>>;
    knownCardIds: z.ZodDefault<z.ZodArray<z.ZodUUID>>;
    excludedCardIds: z.ZodDefault<z.ZodArray<z.ZodUUID>>;
}, z.core.$strip>;
export declare const ListUserCardsQuerySchema: z.ZodObject<{
    languageCode: z.ZodString;
    status: z.ZodOptional<z.ZodEnum<{
        NEW: "NEW";
        LEARNING: "LEARNING";
        REVIEW: "REVIEW";
    }>>;
    search: z.ZodOptional<z.ZodString>;
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const ReportTranslationBodySchema: z.ZodObject<{
    note: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
//# sourceMappingURL=user-card.schema.d.ts.map