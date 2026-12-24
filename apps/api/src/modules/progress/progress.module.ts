import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UserCardsModule } from '../user-cards/user-cards.module.js';
import { UserModule } from '../user/user.module.js';
import { ProgressController } from './progress.controller.js';
import { ProgressOverviewService } from './progress-overview.service.js';
import { ProgressService } from './progress.service.js';

@Module({
  imports: [PrismaModule, UserModule, UserCardsModule],
  controllers: [ProgressController],
  providers: [ProgressService, ProgressOverviewService],
  exports: [ProgressService],
})
export class ProgressModule {}
