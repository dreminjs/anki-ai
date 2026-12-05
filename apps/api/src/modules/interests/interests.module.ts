import { Module } from '@nestjs/common';
import { interestsRepositoryProvider } from './interests-repository.provider.js';
import { InterestsController } from './interests.controller.js';
import { InterestsService } from './interests.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [InterestsController],
  providers: [interestsRepositoryProvider, InterestsService],
  exports: [InterestsService],
})
export class InterestsModule {}
