import { forwardRef, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { TextsModule } from '../texts/texts.module.js';
import { UserCardsModule } from '../user-cards/user-cards.module.js';
import { UserModule } from '../user/user.module.js';
import { ProgressController } from './progress.controller.js';
import { ProgressService } from './progress.service.js';

@Module({
  imports: [
    PrismaModule,
    UserModule,
    UserCardsModule,
    forwardRef(() => TextsModule),
  ],
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}
