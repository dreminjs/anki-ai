import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  AI_PATTERNS,
  type TGenerateAffectionateNameDto,
  type TGenerateAffectionateNameEvent,
  type TGenerateAffectionateNameResult,
} from 'contracts';
import { AI_SERVICE } from '../app/app-microservices.js';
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
import { User, VerificationCode } from '../../../generated/prisma/client.js';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectUserRepository() private readonly userRepository: IUserRepository,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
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

  async generateAffectionateName(
    dto: TGenerateAffectionateNameDto,
  ): Promise<TGenerateAffectionateNameResult> {
    return firstValueFrom(
      this.aiClient.send<
        TGenerateAffectionateNameResult,
        TGenerateAffectionateNameDto
      >(AI_PATTERNS.GENERATE_AFFECTIONATE_NAME, dto),
    );
  }

  async processAffectionateName(
    payload: TGenerateAffectionateNameEvent,
  ): Promise<void> {
    try {
      const result = await this.generateAffectionateName({
        name: payload.name,
        locale: payload.locale,
      });
      await this.userRepository.updateAffectionateName(
        payload.userId,
        result.affectionateName,
      );
    } catch (error) {
      this.logger.error(
        `Failed to generate affectionate name for user ${payload.userId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async saveVerificationCode(
    userId: string,
    code: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.userRepository.saveVerificationCode(userId, code, expiresAt);
  }

  async findVerificationCodeByUserId(
    userId: string,
  ): Promise<VerificationCode | null> {
    return this.userRepository.findVerificationCodeByUserId(userId);
  }

  async confirmEmailByCode(code: string): Promise<TUser> {
    const user = await this.userRepository.confirmEmailByCode(code);
    return this.toUser(user);
  }

  private toUser(input: TUserWithInfo): TUser {
    return UserSchema.parse(input);
  }
}
