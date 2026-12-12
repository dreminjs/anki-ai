import { Module } from '@nestjs/common';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { CardsRepository } from './cards.repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { LexemeModule } from '../../lexeme/lexeme.module';

@Module({
  imports: [PrismaModule, LexemeModule],
  controllers: [CardsController],
  providers: [CardsService, CardsRepository],
  exports: [CardsService],
})
export class CardsModule {}
