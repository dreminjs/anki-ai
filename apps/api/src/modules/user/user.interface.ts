import {
  Prisma,
  User,
  VerificationCode,
} from '../../../generated/prisma/client.js';
import type { TSetupUserDto } from 'types';
import {
  TCreateUserDto,
  TCreateUserInfoDto,
} from './types/create-user.types.js';
import {
  TUpdateUserDto,
  TUpdateUserInfoDto,
} from './types/update-user.types.js';

export const userWithInfoInclude = {
  userInfo: {
    include: {
      nativeLanguage: true,
    },
  },
} satisfies Prisma.UserInclude;

export type TUserWithInfo = Prisma.UserGetPayload<{
  include: typeof userWithInfoInclude;
}>;

export interface IUserRepository {
  findOneById(userId: string): Promise<TUserWithInfo | null>;
  findOneByEmail(email: string): Promise<TUserWithInfo | null>;
  findOneByCode(code: string): Promise<User | null>;
  createOne(dto: TCreateUserDto): Promise<TUserWithInfo>;
  updateOneById(dto: TUpdateUserDto, userId: string): Promise<TUserWithInfo>;
  createUserInfo(
    dto: TCreateUserInfoDto,
    userId: string,
  ): Promise<TUserWithInfo>;
  updateUserInfo(
    dto: TUpdateUserInfoDto,
    userId: string,
  ): Promise<TUserWithInfo>;
  updateAffectionateName(
    userId: string,
    affectionateName: string,
  ): Promise<void>;
  setupProfile(userId: string, dto: TSetupUserDto): Promise<TUserWithInfo>;
  saveVerificationCode(
    userId: string,
    code: string,
    expiresAt: Date,
  ): Promise<void>;
  findVerificationCodeByUserId(
    userId: string,
  ): Promise<VerificationCode | null>;
  confirmEmailByCode(code: string): Promise<TUserWithInfo>;
}
