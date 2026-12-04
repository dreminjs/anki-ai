import { TCreateUserDto, TCreateUserInfoDto } from './create-user.types.js';

export type TUpdateUserDto = Partial<TCreateUserDto>;
export type TUpdateUserInfoDto = Partial<TCreateUserInfoDto>;
