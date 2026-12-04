import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import fastifyCookie from '@fastify/cookie';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  app.register(fastifyCookie)
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
