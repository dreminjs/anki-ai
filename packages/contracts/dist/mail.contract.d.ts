import z from "zod";
export declare const MAIL_QUEUE: "mail_queue";
export declare const MAIL_PATTERNS: {
    readonly SEND_VERIFICATION: "mail.send_verification";
};
export declare const SendVerificationSchema: z.ZodObject<{
    email: z.ZodEmail;
    code: z.ZodString;
}, z.core.$strip>;
export type TSendVerificationSchema = z.infer<typeof SendVerificationSchema>;
//# sourceMappingURL=mail.contract.d.ts.map