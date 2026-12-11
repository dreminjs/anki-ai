import z from "zod";
import { CefrLevelSchema, LanguageSchema, PartOfSpeechSchema } from "./language.schema";
export type TLanguage = z.infer<typeof LanguageSchema>;
export type TCefrLevel = z.infer<typeof CefrLevelSchema>;
export type TPartOfSpeech = z.infer<typeof PartOfSpeechSchema>;
//# sourceMappingURL=language.interface.d.ts.map