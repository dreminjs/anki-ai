import z from "zod";
import { UserInfoSchema, UserSchema } from "./user.schema";
export type TUserInfo = z.infer<typeof UserInfoSchema>;
export type TUser = z.infer<typeof UserSchema>;
//# sourceMappingURL=user.interface.d.ts.map