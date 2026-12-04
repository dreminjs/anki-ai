import z from "zod";

export const LanguageSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
});
