import { Module } from '@nestjs/common';
import { RedisModule } from '../infra/redis/redis.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CardPackCoverBackfillService } from './card-pack-cover-backfill.service.js';
import { CardPacksController } from './card-packs.controller.js';
import { CardPacksRepository } from './card-packs.repository.js';
import { CardPacksService } from './card-packs.service.js';

@Module({
  imports: [PrismaModule, RedisModule],
  providers: [
    CardPacksRepository,
    CardPacksService,
    CardPackCoverBackfillService,
  ],
  controllers: [CardPacksController],
  exports: [CardPacksService],
})
export class CardPacksModule {}
