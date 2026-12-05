import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { appServiceProvider } from './app-service.provider.js';
import { HandlebarsAdapter } from "@nestjs-modules/mailer/adapters/handlebars.adapter";
import { join } from "node:path";
import { MailerModule } from "@nestjs-modules/mailer";

@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        host: 'smtp.gmail.com',
        port: 587,
        auth: {
          user: process.env.APP_EMAIL,
          pass: process.env.APP_PASSWORD,
        },
      },
      defaults: {
        from: '"No Reply" <noreply@example.com>',
      },
      template: {
        adapter: new HandlebarsAdapter(),
        dir: join('src', 'views'),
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
