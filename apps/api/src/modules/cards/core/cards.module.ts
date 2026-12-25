import { Module } from '@nestjs/common';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { CardsRepository } from './cards.repository';
import { RedisModule } from '../../infra/redis/redis.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { LexemeModule } from '../../lexeme/lexeme.module';

@Module({
  imports: [PrismaModule, RedisModule, LexemeModule],
  controllers: [CardsController],
  providers: [CardsService, CardsRepository],
  exports: [CardsService],
})
export class CardsModule {}
