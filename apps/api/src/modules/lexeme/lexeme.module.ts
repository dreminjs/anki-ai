import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { LexemeController } from './lexeme.controller';
import { LexemeRepository } from './lexeme.repository';
import { LexemeService } from './lexeme.service';

@Module({
  imports: [PrismaModule],
  controllers: [LexemeController],
  providers: [LexemeService, LexemeRepository],
  exports: [LexemeService],
})
export class LexemeModule {}
