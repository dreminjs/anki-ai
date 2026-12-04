import z from "zod";

export const MAIL_QUEUE = 'mail_queue' as const;

export const MAIL_PATTERNS = {
    SEND_VERIFICATION: 'mail.send_verification',
} as const;

export const SendVerificationSchema = z.object({
    email: z.email(),
    code: z.string().min(1),
});

export type TSendVerificationSchema = z.infer<typeof SendVerificationSchema>