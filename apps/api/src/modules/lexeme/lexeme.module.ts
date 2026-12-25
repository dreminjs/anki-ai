import { Module } from '@nestjs/common';
import { RedisModule } from '../infra/redis/redis.module';
import { PrismaModule } from '../prisma/prisma.module';
import { LexemeAuditWorkerService } from './lexeme-audit-worker.service';
import { LexemeImageBackfillService } from './lexeme-image-backfill.service';
import { LexemeSeedBackfillService } from './lexeme-seed-backfill.service';
import { LexemeController } from './lexeme.controller';
import { LexemeRepository } from './lexeme.repository';
import { LexemeService } from './lexeme.service';

@Module({
  imports: [PrismaModule, RedisModule],
  controllers: [LexemeController],
  providers: [
    LexemeService,
    LexemeRepository,
    LexemeImageBackfillService,
    LexemeSeedBackfillService,
    LexemeAuditWorkerService,
  ],
  exports: [LexemeService],
})
export class LexemeModule {}
