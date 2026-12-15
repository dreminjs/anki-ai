import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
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

  @EventPattern(MAIL_PATTERNS.SEND_VERIFICATION)
  async sendMailVerification(@Payload() payload: TSendVerificationMailDto) {
    const dto = SendVerificationMailSchema.parse(payload);
    await this.appService.sendMailVerification(dto);
  }
}
