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
} from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import type { FastifyReply } from "fastify";
// import {
//   authSchema,
//   IStandartResponse,
//   signUpSchema,
//   forgotPasswordSchema,
//   verifyCodeSchema,
//   type AuthDto,
//   type SignUpDto,
//   type TChangePassword,
//   type TForgotPasswordDto,
//   type TVerifyCodeDto,
//   type TRequestChangePassword,
// } from "types";
import { CurrentUser } from "../user/decorators/user.decorator.js";
import { AccessTokenGuard } from "../token/guards/accees-token.guard.js";
import { minutes, Throttle } from "@nestjs/throttler";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}
  // @Throttle({ default: { limit: 1000, ttl: minutes(1) } })
  // @Post("login")
  // async login(
  //   @Body({ schema: authSchema }) authDto: AuthDto,
  //   @Res({ passthrough: true }) res: FastifyReply,
  // ): Promise<IStandartResponse> {
  //   return await this.authService.login(authDto, res);
  // }

  // @Throttle({ default: { limit: 1000, ttl: minutes(1) } })
  // @Post("register")
  // async register(
  //   @Body({ schema: signUpSchema }) authDto: SignUpDto,
  //   @Res({ passthrough: true }) res: FastifyReply,
  // ): Promise<IStandartResponse> {
  //   return await this.authService.register(authDto, res);
  // }

  // @UseGuards(AccessTokenGuard)
  // @Delete("logout")
  // async logout(
  //   @CurrentUser("id") id: string,
  //   @Res({ passthrough: true }) res: FastifyReply,
  // ): Promise<void> {
  //   await this.authService.logout(id, res);
  // }

  // @Render("thankYouForConfirmation.hbs")
  // @Get("confirm-your-email/:token")
  // async confirmYourEmail(@Param("token") token: string) {
  //   const user = await this.authService.verifyEmailConfirmationToken(token);
  //   return { name: user.firstName };
  // }

  // @Get("thank-you-for-confirmation")
  // thankYouForConfirmation(@Res() res: FastifyReply) {
  //   return res.view("thankYouForConfirmation.hbs");
  // }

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
