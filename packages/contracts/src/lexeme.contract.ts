import z from "zod";

export const LEXEME_QUEUE = "lexeme_queue" as const;

export const LEXEME_PATTERNS = {
  ENRICH_CUSTOM_WORD: "lexeme.enrich-custom-word",
} as const;

export const EnrichCustomWordEventSchema = z.object({
  userCardId: z.uuid(),
  userLanguageId: z.uuid(),
  word: z.string(),
  userTranslation: z.string(),
  targetLanguageCode: z.string(),
  nativeLanguageCode: z.string(),
});

export type TEnrichCustomWordEvent = z.infer<typeof EnrichCustomWordEventSchema>;
