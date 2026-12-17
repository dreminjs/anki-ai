import {
  Body,
  Controller,
  Post,
  Res,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { FastifyReply } from 'fastify';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { minutes, Throttle } from '@nestjs/throttler';
import {
  AuthSchema,
  ResendVerificationCodeSchema,
  VerificationCodeSchema,
  type TAuthDto,
  type TAuthResponse,
  type TResendVerificationCodeDto,
  type TStandartResponse,
  type TVerificationCode,
} from 'types';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }
  @Throttle({ default: { limit: 1000, ttl: minutes(1) } })
  @Post("login")
  async login(
    @Body({ schema: AuthSchema }) authDto: TAuthDto,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<TAuthResponse> {
    return await this.authService.login(authDto, res);
  }

  @Throttle({ default: { limit: 1000, ttl: minutes(1) } })
  @Post('register')
  async register(
    @Body({ schema: AuthSchema }) authDto: TAuthDto,
  ): Promise<TStandartResponse> {
    return await this.authService.register(authDto);
  }

  @Post('confirm-email')
  async confirmEmail(
    @Body({ schema: VerificationCodeSchema })
    dto: TVerificationCode,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<TAuthResponse> {
    return this.authService.confirmEmail(dto, res);
  }

  @Throttle({ default: { limit: 1, ttl: minutes(15) } })
  @Post('resend-verification')
  async resendVerificationCode(
    @Body({ schema: ResendVerificationCodeSchema })
    dto: TResendVerificationCodeDto,
  ): Promise<TStandartResponse> {
    return this.authService.resendVerificationCode(dto);
  }

  @UseGuards(AccessTokenGuard)
  @Delete("logout")
  async logout(
    @CurrentUser("id") id: string,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<void> {
    await this.authService.logout(id, res);
  }

  // @Post("forgot-password")
  // async forgotPassword(
  //   @Body({ schema: forgotPasswordSchema }) dto: TForgotPasswordDto,
  // ): Promise<IStandartResponse> {
  //   return this.authService.forgotPassword(dto);
  // }

  // @Post("forgot-password/verify")
  // async verifyCodeByForgotPassword(
  //   @Body({ schema: verifyCodeSchema }) dto: TVerifyCodeDto,
  // ) {}
}
