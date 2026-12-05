import { Body, Controller, Get } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import {
  MAIL_PATTERNS,
  SendVerificationMailSchema,
  type TSendVerificationMailDto,
} from 'contracts';
import type { IAppService } from './app.interface.js';
import { InjectAppService } from './app-service.provider.js';

@Controller()
export class AppController {
  constructor(@InjectAppService() private readonly appService: IAppService) {}

  @MessagePattern(MAIL_PATTERNS.SEND_VERIFICATION)
  async sendMailVerification(
    @Body({
      schema: SendVerificationMailSchema,
    })
    body: TSendVerificationMailDto,
  ) {
    await this.appService.sendMailVerification(body);
  }
}
