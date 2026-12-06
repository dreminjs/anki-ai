import z from "zod";
import { CefrLevelSchema, LanguageSchema } from "./language.schema";
export type TLanguage = z.infer<typeof LanguageSchema>;
export type TCefrLevel = z.infer<typeof CefrLevelSchema>;
//# sourceMappingURL=language.interface.d.ts.map