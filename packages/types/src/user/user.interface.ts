import z from "zod";
import {
  CefrLevelSchema,
  CreateUserLanguageSchema,
  UpdateUserLanguageSchema,
  UserInfoSchema,
  UserSchema,
} from "./user.schema";

export type TCefrLevel = z.infer<typeof CefrLevelSchema>;

export type TUserInfo = z.infer<typeof UserInfoSchema>;
export type TUser = z.infer<typeof UserSchema>;
export type TCreateUserLanguageDto = z.infer<typeof CreateUserLanguageSchema>;
export type TUpdateUserLanguageDto = z.infer<typeof UpdateUserLanguageSchema>;
