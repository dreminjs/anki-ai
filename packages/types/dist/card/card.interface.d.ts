import { CheckCardCorrectnessResultSchema, CheckCardCorrectnessSchema } from "./card.schema";
import z from "zod";
export type TCheckCardCorrectnessDto = z.infer<typeof CheckCardCorrectnessSchema>;
export type TCheckCardCorrectnessResultDto = z.infer<typeof CheckCardCorrectnessResultSchema>;
//# sourceMappingURL=card.interface.d.ts.map