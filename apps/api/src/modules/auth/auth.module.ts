import { forwardRef, Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "../auth/auth.service.js";
import { UserModule } from "../user/user.module.js";
import { TokenModule } from "../token/token.module.js";
import { AuthPasswordController } from "./auth-password/auth-password.controller.js";

@Module({
  imports: [UserModule, forwardRef(() => TokenModule)],
  controllers: [AuthController, AuthPasswordController],
  providers: [AuthService],
})
export class AuthModule { }
