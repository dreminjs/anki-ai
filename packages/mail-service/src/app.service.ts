import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { TSendVerificationMailDto } from 'contracts';
import { IAppService } from './app.interface.js';

@Injectable()
export class AppService implements IAppService {
  constructor(private readonly mailerService: MailerService) {}

  async sendMailVerification(dto: TSendVerificationMailDto) {
    await this.mailerService.sendMail({
      to: dto.email,
      subject: 'Confirm your email',
      template: 'confirmEmail',
      context: dto,
    });
  }
}
