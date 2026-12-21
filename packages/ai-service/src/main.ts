import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AI_QUEUE } from "contracts"

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {

      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'],
        queueOptions: {
          durable: true,
        },
        queue: AI_QUEUE,
      },
    },
  );
  await app.listen();
}
await bootstrap();
