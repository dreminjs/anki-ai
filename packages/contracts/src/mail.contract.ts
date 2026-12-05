import z from "zod";

export const MAIL_QUEUE = 'mail_queue' as const;

export const MAIL_PATTERNS = {
    SEND_VERIFICATION: 'mail.send_verification',
} as const;

export const SendVerificationMailSchema = z.object({
  email: z.email(),
  code: z.string().min(6),
})

export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>
