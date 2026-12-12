import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from '../prisma/prisma.module';
import { APP_FILTER } from '@nestjs/core';
import { AppErrorFilter } from '../../filters/app-filter.filter';
import { ClientsModule, RmqOptions, Transport } from '@nestjs/microservices';
import { AI_SERVICE, LEXEME_SERVICE, MAIL_SERVICE } from './app-microservices';
import { createRmqClientOptions } from './app-microservice-register.helper';
import { AI_QUEUE, LEXEME_QUEUE, MAIL_QUEUE } from 'contracts';
import { AuthModule } from '../auth/auth.module';
import { TokenModule } from '../token/token.module';
import { UserModule } from '../user/user.module';
import { InterestsModule } from '../interests/interests.module';
import { CardPacksModule } from '../card-packs/card-packs.module';
import { UserCardsModule } from '../user-cards/user-cards.module';
import { ConfigModule } from '@nestjs/config';
import { CardsModule } from '../cards/core/cards.module';
import { LexemeModule } from '../lexeme/lexeme.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    TokenModule,
    UserModule,
    InterestsModule,
    CardPacksModule,
    UserCardsModule,
    CardsModule,
    LexemeModule,
    ConfigModule.forRoot({ isGlobal: true }),
    ClientsModule.registerAsync({
      isGlobal: true,
      clients: [
        {
          name: AI_SERVICE,
          useFactory: () => createRmqClientOptions(AI_QUEUE),
        },
        {
          name: MAIL_SERVICE,
          useFactory: () => createRmqClientOptions(MAIL_QUEUE),
        },
        {
          name: LEXEME_SERVICE,
          useFactory: () => createRmqClientOptions(LEXEME_QUEUE),
        },
      ],
    }),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: AppErrorFilter }],
})
export class AppModule {}
