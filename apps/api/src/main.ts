import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import fastifyCookie from '@fastify/cookie';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { MicroserviceOptions } from '@nestjs/microservices';
import { LEXEME_QUEUE } from 'contracts';
import { createRmqClientOptions } from './modules/app/app-microservice-register.helper';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  app.register(fastifyCookie);

  app.connectMicroservice<MicroserviceOptions>(
    createRmqClientOptions(LEXEME_QUEUE),
  );

  const config = new DocumentBuilder()
    .setTitle('Anki AI API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .addCookieAuth('accessToken')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
