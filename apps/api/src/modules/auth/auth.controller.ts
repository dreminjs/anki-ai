import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  Param,
  Render,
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
  VerificationCodeSchema,
  type TAuthDto,
  type TStandartResponse,
  type TVerificationCode,
} from 'types';
import { ZodValidationPipe } from '../../pipes/zod-validation.pipe.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }
  @Throttle({ default: { limit: 1000, ttl: minutes(1) } })
  @Post("login")
  async login(
    @Body({ schema: AuthSchema }) authDto: TAuthDto,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<TStandartResponse> {
    return await this.authService.login(authDto, res);
  }

  @Throttle({ default: { limit: 1000, ttl: minutes(1) } })
  @Post('register')
  async register(
    @Body({ schema: AuthSchema }) authDto: TAuthDto,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<TStandartResponse> {
    return await this.authService.register(authDto, res);
  }

  @Post('confirm-email')
  async confirmEmail(
    @Body({ schema: VerificationCodeSchema })
    dto: TVerificationCode,
  ): Promise<TStandartResponse> {
    return this.authService.confirmEmail(dto);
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
