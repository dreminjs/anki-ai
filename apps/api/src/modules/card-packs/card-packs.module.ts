import { Module } from '@nestjs/common';
import { CardPacksService } from './card-packs.service.js';
import { CardPacksController } from './card-packs.controller.js';
import { CardPacksRepository } from './card-packs.repository.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  providers: [CardPacksRepository, CardPacksService],
  controllers: [CardPacksController],
  exports: [CardPacksService],
})
export class CardPacksModule { }
