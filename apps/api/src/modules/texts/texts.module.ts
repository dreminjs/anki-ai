import { forwardRef, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProgressModule } from '../progress/progress.module.js';
import { SrsModule } from '../srs/srs.module.js';
import { TextsController } from './texts.controller.js';
import { TextsService } from './texts.service.js';

@Module({
  imports: [PrismaModule, SrsModule, forwardRef(() => ProgressModule)],
  controllers: [TextsController],
  providers: [TextsService],
  exports: [TextsService],
})
export class TextsModule {}
