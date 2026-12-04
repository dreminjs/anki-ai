import { Inject, Provider } from '@nestjs/common';
import { InterestsRepository } from './interests.repository';

const INTERESTS_REPOSITORY = 'INTERESTS_REPOSITORY';

export const InjectIntersetsRepository = () => Inject(INTERESTS_REPOSITORY)

export const interestsRepositoryProvider: Provider = {
  useClass: InterestsRepository,
  provide: INTERESTS_REPOSITORY,
};
