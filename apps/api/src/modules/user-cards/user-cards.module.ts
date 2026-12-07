import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UserCardsRepository } from './user-cards.repository.js';
import { UserCardsService } from './user-cards.service.js';
import { UserCardsController } from './user-cards.controller.js';
import { CardsModule } from '../cards/core/cards.module.js';

@Module({
  imports: [PrismaModule, CardsModule],
  providers: [UserCardsRepository, UserCardsService],
  controllers: [UserCardsController],
  exports: [UserCardsService],
})
export class UserCardsModule {}
