import z from "zod";
import { AttachUserInterestSchema, CreateInterestSchema, SetUserInterestsSchema, UpdateInterestSchema } from "./interest.schema";
export type TCreateInterestDto = z.infer<typeof CreateInterestSchema>;
export type TUpdateInterestDto = z.infer<typeof UpdateInterestSchema>;
export type TAttachUserInterestDto = z.infer<typeof AttachUserInterestSchema>;
export type TSetUserInterestsDto = z.infer<typeof SetUserInterestsSchema>;
//# sourceMappingURL=interest.interface.d.ts.map