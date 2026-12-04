import { Module } from '@nestjs/common';
import { interestsRepositoryProvider } from './interests-repository.provider';
import { InterestsController } from './interests.controller';

@Module({
  controllers: [InterestsController],
  providers: [interestsRepositoryProvider],
})
export class InterestsModule {}
