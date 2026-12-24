import { Module } from '@nestjs/common';
import { RedisModule } from '../infra/redis/redis.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProgressModule } from '../progress/progress.module.js';
import { SrsModule } from '../srs/srs.module.js';
import { TextsController } from './texts.controller.js';
import { TextsService } from './texts.service.js';

@Module({
  imports: [PrismaModule, RedisModule, SrsModule, ProgressModule],
  controllers: [TextsController],
  providers: [TextsService],
  exports: [TextsService],
})
export class TextsModule {}
