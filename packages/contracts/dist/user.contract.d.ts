import z from "zod";
export declare const USER_QUEUE: "user_queue";
export declare const USER_PATTERNS: {
    readonly GENERATE_AFFECTIONATE_NAME: "user.generate-affectionate-name";
};
export declare const GenerateAffectionateNameEventSchema: z.ZodObject<{
    userId: z.ZodUUID;
    name: z.ZodString;
    locale: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TGenerateAffectionateNameEvent = z.infer<typeof GenerateAffectionateNameEventSchema>;
//# sourceMappingURL=user.contract.d.ts.map