import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import { join } from 'node:path';
import { loadEnvFile } from 'node:process';
import { AppController } from './app.controller.js';
import { appServiceProvider } from './app-service.provider.js';

try {
  loadEnvFile('.env');
} catch {
  // .env may be provided via environment
}

const smtpHost = process.env.SMTP_HOST ?? 'smtp.gmail.com';
const smtpPort = Number(process.env.SMTP_PORT ?? 465);
const smtpSecure =
  process.env.SMTP_SECURE !== undefined
    ? process.env.SMTP_SECURE === 'true'
    : smtpPort === 465;
const useAuth =
  process.env.SMTP_AUTH !== 'false' &&
  Boolean(process.env.APP_EMAIL && process.env.APP_PASSWORD);

const rawEmail = process.env.APP_EMAIL?.trim();
const fromEmail =
  rawEmail && rawEmail.includes('@') ? rawEmail : 'noreply@anki-ai.com';

@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        ...(useAuth
          ? {
              auth: {
                user: process.env.APP_EMAIL,
                pass: process.env.APP_PASSWORD,
              },
            }
          : {}),
      },
      defaults: {
        from: `Anki AI <${fromEmail}>`,
      },
      template: {
        adapter: new HandlebarsAdapter(),
        dir: join(process.cwd(), 'src', 'views'),
        options: {
          strict: true,
        },
      },
    }),
  ],
  controllers: [AppController],
  providers: [appServiceProvider],
})
export class AppModule {}
