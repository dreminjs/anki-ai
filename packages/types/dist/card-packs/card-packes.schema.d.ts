import z from "zod";
export declare const CardPackSortBySchema: z.ZodEnum<{
    id: "id";
    category: "category";
}>;
export declare const CuratedPackCategorySchema: z.ZodEnum<{
    collocations: "collocations";
    live_speech: "live_speech";
    phrasal_verbs: "phrasal_verbs";
    media_books: "media_books";
    exams: "exams";
    work_it: "work_it";
    travel_daily: "travel_daily";
    native_age: "native_age";
}>;
export declare const FindManyCardPacksQueryParamsSchema: z.ZodObject<{
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodNumber>;
    interestId: z.ZodOptional<z.ZodUUID>;
    interestIds: z.ZodPreprocess<z.ZodOptional<z.ZodArray<z.ZodUUID>>, unknown>;
    interestCategoryId: z.ZodOptional<z.ZodUUID>;
    category: z.ZodOptional<z.ZodEnum<{
        collocations: "collocations";
        live_speech: "live_speech";
        phrasal_verbs: "phrasal_verbs";
        media_books: "media_books";
        exams: "exams";
        work_it: "work_it";
        travel_daily: "travel_daily";
        native_age: "native_age";
    }>>;
    profileId: z.ZodOptional<z.ZodUUID>;
    languageId: z.ZodOptional<z.ZodUUID>;
    languageCode: z.ZodOptional<z.ZodString>;
    level: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodOptional<z.ZodEnum<{
        id: "id";
        category: "category";
    }>>;
}, z.core.$strip>;
export declare const GetCardPackDetailQuerySchema: z.ZodObject<{
    profileId: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
//# sourceMappingURL=card-packes.schema.d.ts.map