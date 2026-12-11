import z from "zod";

export const LanguageSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
});

export const CefrLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

export const PartOfSpeechSchema = z.enum([
  "noun",
  "verb",
  "adjective",
  "adverb",
  "phrase",
  "other",
]);
