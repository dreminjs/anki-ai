import z from "zod";
import { CreateUserLanguageSchema, SetupUserSchema, UpdateUserLanguageSchema, UserInfoSchema, UserSchema } from "./user.schema";
export type TUserInfo = z.infer<typeof UserInfoSchema>;
export type TUser = z.infer<typeof UserSchema>;
export type TCreateUserLanguageDto = z.infer<typeof CreateUserLanguageSchema>;
export type TUpdateUserLanguageDto = z.infer<typeof UpdateUserLanguageSchema>;
export type TSetupUserDto = z.infer<typeof SetupUserSchema>;
//# sourceMappingURL=user.interface.d.ts.map