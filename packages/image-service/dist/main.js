import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { IMAGE_QUEUE } from 'contracts';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const logger = new Logger('ImageServiceBootstrap');
    const rmqUrl = process.env.RABBITMQ_URL ?? 'amqp://localhost:5672';
    const app = await NestFactory.createMicroservice(AppModule, {
        transport: Transport.RMQ,
        options: {
            urls: [rmqUrl],
            queue: IMAGE_QUEUE,
            queueOptions: {
                durable: true,
            },
        },
    });
    await app.listen();
    logger.log(`Image microservice listening on RMQ queue "${IMAGE_QUEUE}"`);
}
await bootstrap();
//# sourceMappingURL=main.js.map