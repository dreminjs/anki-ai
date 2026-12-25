import { Inject, Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { TokenService } from '../token/token.service.js';
import { hashPassword, comparePasswords } from './helpers/hash.js';
import { FastifyReply } from 'fastify';
import {
  BadRequestError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
} from '../../classes/app.error.js';
import {
  TAuthDto,
  TAuthResponse,
  TResendVerificationCodeDto,
  TStandartResponse,
  TUser,
  TVerificationCode,
  UserSchema,
} from 'types';
import { MAIL_SERVICE } from '../app/app-microservices.js';
import { ClientProxy } from '@nestjs/microservices';
import { MAIL_PATTERNS, TSendVerificationMailDto } from 'contracts';
import { firstValueFrom } from 'rxjs';
import { generateVerificationCode } from '../../helpers/generate-6-code.js';

const VERIFICATION_CODE_TTL_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
    @Inject(MAIL_SERVICE) private client: ClientProxy,
  ) { }

  async loginValidate({
    email,
    isUserRequired,
  }: {
    email: string;
    isUserRequired: boolean;
  }): Promise<TUser | null> {
    const candidate = await this.userService.findOneByEmail(email);
    if (isUserRequired && !candidate) {
      throw new NotFoundError('User not found');
    }
    else if (!isUserRequired && candidate) {
      throw new NotFoundError('User already exists');
    }

    return candidate;
  }

  async login(dto: TAuthDto, res: FastifyReply): Promise<TAuthResponse> {
    const user = await this.userService.findAuthByEmail(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await comparePasswords(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const safeUser = UserSchema.parse(user);

    if (!safeUser.emailConfirmed) {
      return { user: safeUser, accessToken: null };
    }

    const { accessToken } = await this.tokenService.generateAuthTokens(
      {
        email: user.email,
        userId: user.id,
      },
      res,
    );

    return { user: safeUser, accessToken };
  }

  async register(dto: TAuthDto): Promise<TStandartResponse> {
    const existing = await this.userService.findOneByEmail(dto.email);
    if (existing) {
      return { message: 'Verification code sent to email' };
    }
    const hashedPassword = await hashPassword(dto.password);
    const newUser = await this.userService.createOne({
      email: dto.email,
      passwordHash: hashedPassword,
    });

    await this.sendVerificationCode(newUser.id, newUser.email);

    return { message: 'Verification code sent to email' };
  }

  async resendVerificationCode(
    dto: TResendVerificationCodeDto,
  ): Promise<TStandartResponse> {
    const user = await this.userService.findOneByEmail(dto.email);
    if (!user) {
      throw new NotFoundError('User');
    }

    if (user.emailConfirmed) {
      throw new BadRequestError('Email is already confirmed');
    }

    const existing = await this.userService.findVerificationCodeByUserId(
      user.id,
    );

    if (existing) {
      const elapsedMs = Date.now() - existing.createdAt.getTime();
      if (elapsedMs < VERIFICATION_CODE_TTL_MS) {
        const retryAfterMinutes = Math.ceil(
          (VERIFICATION_CODE_TTL_MS - elapsedMs) / 60_000,
        );
        throw new TooManyRequestsError(
          `Verification code can be resent in ${retryAfterMinutes} min`,
        );
      }
    }

    await this.sendVerificationCode(user.id, user.email);

    return { message: 'Verification code sent to email' };
  }

  private async sendVerificationCode(
    userId: string,
    email: string,
  ): Promise<void> {
    const verificationCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + VERIFICATION_CODE_TTL_MS);
    await this.userService.saveVerificationCode(
      userId,
      verificationCode,
      expiresAt,
    );

    await firstValueFrom(
      this.client.emit<void, TSendVerificationMailDto>(
        MAIL_PATTERNS.SEND_VERIFICATION,
        { email, code: verificationCode },
      ),
    );
  }

  async confirmEmail(
    dto: TVerificationCode,
    res: FastifyReply,
  ): Promise<TAuthResponse> {
    const user = await this.userService.confirmEmailByCode(dto.code);
    const { accessToken } = await this.tokenService.generateAuthTokens(
      {
        email: user.email,
        userId: user.id,
      },
      res,
    );
    return { user: UserSchema.parse(user), accessToken };
  }

  async logout(userId: string, res: FastifyReply): Promise<void> {
    await this.tokenService.logout(userId, res);
  }
}
