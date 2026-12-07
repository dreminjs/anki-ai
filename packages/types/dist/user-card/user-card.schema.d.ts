import z from "zod";
export declare const CreateUserCardReviewSchema: z.ZodObject<{
    userCardId: z.ZodUUID;
    swipeDir: z.ZodEnum<{
        RIGHT: "RIGHT";
        LEFT: "LEFT";
    }>;
    answerMs: z.ZodNumber;
    clientEventId: z.ZodUUID;
}, z.core.$strip>;
//# sourceMappingURL=user-card.schema.d.ts.map