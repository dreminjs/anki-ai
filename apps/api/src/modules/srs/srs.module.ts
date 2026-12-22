import { forwardRef, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProgressModule } from '../progress/progress.module.js';
import { UserCardsModule } from '../user-cards/user-cards.module.js';
import { UserModule } from '../user/user.module.js';
import { FsrsScheduler } from './fsrs.scheduler.js';
import { GradingService } from './grading.service.js';
import { ReviewService } from './review.service.js';
import { SessionService } from './session.service.js';
import { SrsController } from './srs.controller.js';

@Module({
  imports: [
    PrismaModule,
    UserModule,
    UserCardsModule,
    forwardRef(() => ProgressModule),
  ],
  controllers: [SrsController],
  providers: [FsrsScheduler, GradingService, ReviewService, SessionService],
  exports: [FsrsScheduler, GradingService, ReviewService, SessionService],
})
export class SrsModule {}
