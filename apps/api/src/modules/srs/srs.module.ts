import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { FsrsScheduler } from './fsrs.scheduler.js';
import { GradingService } from './grading.service.js';
import { ReviewService } from './review.service.js';
import { SessionService } from './session.service.js';
import { SrsController } from './srs.controller.js';

@Module({
  imports: [PrismaModule],
  controllers: [SrsController],
  providers: [FsrsScheduler, GradingService, ReviewService, SessionService],
  exports: [FsrsScheduler, GradingService, ReviewService, SessionService],
})
export class SrsModule {}
