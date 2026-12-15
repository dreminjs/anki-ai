import z from "zod";

export const USER_QUEUE = "user_queue" as const;

export const USER_PATTERNS = {
  GENERATE_AFFECTIONATE_NAME: "user.generate-affectionate-name",
} as const;

export const GenerateAffectionateNameEventSchema = z.object({
  userId: z.uuid(),
  name: z.string().trim().min(1),
  locale: z.string().optional(),
});

export type TGenerateAffectionateNameEvent = z.infer<
  typeof GenerateAffectionateNameEventSchema
>;
