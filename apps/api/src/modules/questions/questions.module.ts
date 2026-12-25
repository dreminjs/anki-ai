import { Module } from '@nestjs/common';
import { RedisModule } from '../infra/redis/redis.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProgressModule } from '../progress/progress.module.js';
import { QuestionsController } from './questions.controller.js';
import { QuestionsService } from './questions.service.js';

@Module({
  imports: [PrismaModule, RedisModule, ProgressModule],
  controllers: [QuestionsController],
  providers: [QuestionsService],
  exports: [QuestionsService],
})
export class QuestionsModule {}
