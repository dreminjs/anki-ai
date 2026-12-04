import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from '../prisma/prisma.module';
import { APP_FILTER } from '@nestjs/core';
import { AppErrorFilter } from '../../filters/app-filter.filter';
import { ClientsModule, RmqOptions, Transport } from '@nestjs/microservices';
import { AI_SERVICE, MAIL_SERVICE } from './app-microservices';

function createRmqClientOptions(queue: string): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: {
      urls: [
        `amqp://guest:guest@localhost:${process.env.RABBIT_MQ_PORT ?? 5672}`,
      ],
      queue,
    },
  };
}

@Module({
  imports: [
    PrismaModule,
    ClientsModule.registerAsync({
      isGlobal: true,
      clients: [
        {
          name: AI_SERVICE,
          useFactory: () => createRmqClientOptions('ai_queue'),
        },
        {
          name: MAIL_SERVICE,
          useFactory: () => createRmqClientOptions('mail_queue'),
        },
      ],
    }),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: AppErrorFilter }],
})
export class AppModule { }
