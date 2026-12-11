import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { MAIL_QUEUE } from 'contracts';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://localhost:5672'],
        queueOptions: {
          durable: false,
        },
        queue: MAIL_QUEUE,
      },
    },
  );
  await app.listen();
}
await bootstrap();
