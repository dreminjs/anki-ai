import { Injectable } from '@nestjs/common';
import { InjectIntersetsRepository } from './interests-repository.provider';
import type { IInterestsRepository } from './interests.interface';

@Injectable()
export class InterstsService {
  constructor(
    @InjectIntersetsRepository()
    private readonly repository: IInterestsRepository,
  ) {}

  async create() {
  }
}
