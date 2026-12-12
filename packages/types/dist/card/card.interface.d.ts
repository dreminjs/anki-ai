import { AddCardExampleSchema, AddCardItemSchema, AddCardsSchema, AddCustomCardItemSchema, AddDictionaryCardItemSchema, CheckCardCorrectnessResultSchema, CheckCardCorrectnessSchema } from "./card.schema";
import z from "zod";
export type TCheckCardCorrectnessDto = z.infer<typeof CheckCardCorrectnessSchema>;
export type TCheckCardCorrectnessResultDto = z.infer<typeof CheckCardCorrectnessResultSchema>;
export type TAddCardExampleDto = z.infer<typeof AddCardExampleSchema>;
export type TAddDictionaryCardItemDto = z.infer<typeof AddDictionaryCardItemSchema>;
export type TAddCustomCardItemDto = z.infer<typeof AddCustomCardItemSchema>;
export type TAddCardItemDto = z.infer<typeof AddCardItemSchema>;
export type TAddCardsDto = z.infer<typeof AddCardsSchema>;
//# sourceMappingURL=card.interface.d.ts.map