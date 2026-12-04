import {
  Injectable,
} from "@nestjs/common";
import { UserService } from "../user/user.service.js";
import { TokenService } from "../token/token.service.js";
import { hashPassword, comparePasswords } from "./helpers/hash.js";
import { MailService } from "../mail/mail.service.js";
import { FastifyReply } from "fastify";
// import {
//   AuthDto,
//   IStandartResponse,
//   SignUpDto,
//   TChangePassword,
//   TForgotPasswordDto,
//   TVerifyCodeDto,
//   type IRequestChangePasswordResult,
// } from "types";
// import { NotFoundError } from "../../classes/app.error.js";
// import { validatePassword } from "./helpers/comparePasswords.js";
import { generateSixDigitsCode } from "./helpers/generate-6-digits-code.js";
import { NotFoundError } from "../../classes/app.error.js";
import { TUser, TAuthDto, TStandartResponse } from "types";

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
    private readonly mailService: MailService,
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
      throw new NotFoundError("User not found");
    } else if (!isUserRequired && candidate) {
      throw new NotFoundError("User already exists");
    }

    return candidate;
  }

  async login(dto: TAuthDto, res: FastifyReply): Promise<TStandartResponse> {
    const user = await this.userService.findAuthByEmail(dto.email);
    if (!user) {
      throw new NotFoundError("User not found");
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

  async register(
    dto: TAuthDto,
    res: FastifyReply,
  ): Promise<TStandartResponse> {
    await this.loginValidate({ email: dto.email, isUserRequired: false });
    const hashedPassword = await hashPassword(dto.password);
    const newUser = await this.userService.createOne({
      email: dto.email,
      passwordHash: hashedPassword,
    });
    // RABBIT MQ JOB
    // this.mailService
    //   .sendConfirmationEmail(
    //     dto.email,
    //     `${dto.firstName} ${dto.lastName.charAt(0)}`,
    //   )
    //   .catch((err) => {
    //     console.error(err);
    //   });
    // return await this.tokenService.generateAuthTokens(
    //   {
    //     email: dto.email,
    //     userId: newUser.id,
    //   },
    //   res,
    // );

    return {
      message: "ok"
    }
  }

  // async verifyEmailConfirmationToken(token: string): Promise<User> {
  //   const email = this.tokenService.verifyEmailConfirmationToken(token).email;
  //   return await this.userService.confirmEmail(email);
  // }

  // async logout(userId: string, res: FastifyReply): Promise<void> {
  //   await this.tokenService.logout(userId, res);
  // }

}
