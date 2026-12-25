import z from "zod";
export declare const CardPackSortBySchema: z.ZodEnum<{
    id: "id";
    category: "category";
}>;
export declare const FindManyCardPacksQueryParamsSchema: z.ZodObject<{
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodNumber>;
    interestId: z.ZodOptional<z.ZodUUID>;
    interestIds: z.ZodPreprocess<z.ZodOptional<z.ZodArray<z.ZodUUID>>, unknown>;
    interestCategoryId: z.ZodOptional<z.ZodUUID>;
    languageId: z.ZodOptional<z.ZodUUID>;
    languageCode: z.ZodOptional<z.ZodString>;
    level: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodOptional<z.ZodEnum<{
        id: "id";
        category: "category";
    }>>;
}, z.core.$strip>;
//# sourceMappingURL=card-packes.schema.d.ts.map