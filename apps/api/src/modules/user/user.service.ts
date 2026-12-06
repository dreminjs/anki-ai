import { Injectable } from '@nestjs/common';
import { InjectUserRepository } from './user-repository.provider.js';
import type { IUserRepository, TUserWithInfo } from './user.interface.js';
import { TUser, UserSchema, type TSetupUserDto } from 'types';
import {
  TCreateUserDto,
  TCreateUserInfoDto,
} from './types/create-user.types.js';
import {
  TUpdateUserDto,
  TUpdateUserInfoDto,
} from './types/update-user.types.js';
import { NotFoundError } from '../../classes/app.error.js';
import { User } from '../../../generated/prisma/client.js';

@Injectable()
export class UserService {
  constructor(
    @InjectUserRepository() private readonly userRepository: IUserRepository,
  ) {}

  async findOneById(id: string): Promise<TUser | null> {
    const user = await this.userRepository.findOneById(id);
    return user ? this.toUser(user) : null;
  }

  async findOneByEmail(email: string): Promise<TUser | null> {
    const user = await this.userRepository.findOneByEmail(email);
    return user ? this.toUser(user) : null;
  }

  async findOneByCode(code: string): Promise<User> {
    const user = await this.userRepository.findOneByCode(code);

    if (!user) {
      throw new NotFoundError('User is not found.');
    }

    return user;
  }

  async findAuthByEmail(email: string): Promise<TUserWithInfo | null> {
    return this.userRepository.findOneByEmail(email);
  }

  async createOne(dto: TCreateUserDto): Promise<TUser> {
    const user = await this.userRepository.createOne(dto);
    return this.toUser(user);
  }

  async updateOne(dto: TUpdateUserDto, userId: string): Promise<TUser> {
    const updatedUser = await this.userRepository.updateOneById(dto, userId);
    return this.toUser(updatedUser);
  }

  async createUserInfo(
    dto: TCreateUserInfoDto,
    userId: string,
  ): Promise<TUser> {
    const user = await this.userRepository.createUserInfo(dto, userId);
    return this.toUser(user);
  }

  async updateUserInfo(
    dto: TUpdateUserInfoDto,
    userId: string,
  ): Promise<TUser> {
    const user = await this.userRepository.updateUserInfo(dto, userId);
    return this.toUser(user);
  }

  async setupProfile(userId: string, dto: TSetupUserDto): Promise<TUser> {
    const user = await this.userRepository.setupProfile(userId, dto);
    return this.toUser(user);
  }

  async saveVerificationCode(
    userId: string,
    code: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.userRepository.saveVerificationCode(userId, code, expiresAt);
  }

  async confirmEmailByCode(code: string): Promise<void> {
    await this.userRepository.confirmEmailByCode(code);
  }

  private toUser(input: TUserWithInfo): TUser {
    return UserSchema.parse(input);
  }
}
