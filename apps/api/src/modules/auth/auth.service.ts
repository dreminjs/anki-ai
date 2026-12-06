import { Inject, Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { TokenService } from '../token/token.service.js';
import { hashPassword, comparePasswords } from './helpers/hash.js';
import { FastifyReply } from 'fastify';
import { NotFoundError } from '../../classes/app.error.js';
import { TUser, TAuthDto, TStandartResponse, TVerificationCode } from 'types';
import { MAIL_SERVICE } from '../app/app-microservices.js';
import { ClientProxy } from '@nestjs/microservices';
import { MAIL_PATTERNS, TSendVerificationMailDto } from 'contracts';
import { firstValueFrom } from 'rxjs';
import { generateVerificationCode } from '../../helpers/generate-6-code.js';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
    @Inject(MAIL_SERVICE) private client: ClientProxy,
  ) {}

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
    } else if (!isUserRequired && candidate) {
      throw new NotFoundError('User already exists');
    }

    return candidate;
  }

  async login(dto: TAuthDto, res: FastifyReply): Promise<TStandartResponse> {
    const user = await this.userService.findAuthByEmail(dto.email);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    await comparePasswords(dto.password, user.passwordHash!);

    return await this.tokenService.generateAuthTokens(
      {
        email: user.email,
        userId: user.id,
      },
      res,
    );
  }

  async register(dto: TAuthDto, res: FastifyReply): Promise<TStandartResponse> {
    await this.loginValidate({ email: dto.email, isUserRequired: false });
    const hashedPassword = await hashPassword(dto.password);
    const newUser = await this.userService.createOne({
      email: dto.email,
      passwordHash: hashedPassword,
    });

    const verificationCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await this.userService.saveVerificationCode(
      newUser.id,
      verificationCode,
      expiresAt,
    );

    await firstValueFrom(
      this.client.emit<void, TSendVerificationMailDto>(
        MAIL_PATTERNS.SEND_VERIFICATION,
        { email: newUser.email, code: verificationCode },
      ),
    );

    return await this.tokenService.generateAuthTokens(
      {
        email: dto.email,
        userId: newUser.id,
      },
      res,
    );
  }

  async confirmEmail(dto: TVerificationCode): Promise<TStandartResponse> {
    await this.userService.confirmEmailByCode(dto.code);
    return { message: 'Email confirmed successfully' };
  }

  async logout(userId: string, res: FastifyReply): Promise<void> {
    await this.tokenService.logout(userId, res);
  }
}
