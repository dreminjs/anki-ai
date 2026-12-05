import { Injectable } from '@nestjs/common';
import { InjectIntersetsRepository } from './interests-repository.provider.js';
import {
  type IInterestsRepository,
  MAX_USER_INTERESTS,
  TInterestWithCategory,
  TUserInterestWithDetails,
} from './interests.interface.js';
import type {
  TAttachUserInterestDto,
  TCreateInterestDto,
  TSetUserInterestsDto,
  TUpdateInterestDto,
} from 'types';
import { BadRequestError, NotFoundError } from '../../classes/app.error.js';

@Injectable()
export class InterestsService {
  constructor(
    @InjectIntersetsRepository()
    private readonly repository: IInterestsRepository,
  ) {}

  async findAll(): Promise<TInterestWithCategory[]> {
    return this.repository.findAll();
  }

  async findById(id: string): Promise<TInterestWithCategory> {
    const interest = await this.repository.findById(id);
    if (!interest) {
      throw new NotFoundError('Interest');
    }
    return interest;
  }

  async create(dto: TCreateInterestDto): Promise<TInterestWithCategory> {
    return this.repository.create(dto);
  }

  async update(
    id: string,
    dto: TUpdateInterestDto,
  ): Promise<TInterestWithCategory> {
    await this.findById(id);
    return this.repository.update(id, dto);
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.repository.delete(id);
  }

  async findUserInterests(userId: string): Promise<TUserInterestWithDetails[]> {
    return this.repository.findByUserId(userId);
  }

  async attachToUser(
    userId: string,
    dto: TAttachUserInterestDto,
  ): Promise<TUserInterestWithDetails> {
    return this.repository.attachToUser(userId, dto);
  }

  async setUserInterests(
    userId: string,
    dto: TSetUserInterestsDto,
  ): Promise<TUserInterestWithDetails[]> {
    if (dto.interests.length > MAX_USER_INTERESTS) {
      throw new BadRequestError(
        `User cannot have more than ${MAX_USER_INTERESTS} interests`,
      );
    }

    const uniqueIds = new Set(dto.interests.map((item) => item.interestId));
    if (uniqueIds.size !== dto.interests.length) {
      throw new BadRequestError('Duplicate interests are not allowed');
    }

    return this.repository.setUserInterests(userId, dto.interests);
  }

  async detachFromUser(userId: string, interestId: string): Promise<void> {
    await this.repository.detachFromUser(userId, interestId);
  }
}
