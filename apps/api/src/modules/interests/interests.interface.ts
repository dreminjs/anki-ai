import { Prisma } from '../../../generated/prisma/client.js';
import type {
  TAttachUserInterestDto,
  TCreateInterestDto,
  TUpdateInterestDto,
} from 'types';

export const MAX_USER_INTERESTS = 10;

export const interestWithCategoryInclude = {
  interestCategory: true,
} satisfies Prisma.InterestInclude;

export type TInterestWithCategory = Prisma.InterestGetPayload<{
  include: typeof interestWithCategoryInclude;
}>;

export const userInterestInclude = {
  interest: {
    include: {
      interestCategory: true,
    },
  },
} satisfies Prisma.UserInterestInclude;

export type TUserInterestWithDetails = Prisma.UserInterestGetPayload<{
  include: typeof userInterestInclude;
}>;

export interface IInterestsRepository {
  findAll(): Promise<TInterestWithCategory[]>;
  findById(id: string): Promise<TInterestWithCategory | null>;
  findByUserId(userId: string): Promise<TUserInterestWithDetails[]>;
  create(dto: TCreateInterestDto): Promise<TInterestWithCategory>;
  update(id: string, dto: TUpdateInterestDto): Promise<TInterestWithCategory>;
  delete(id: string): Promise<void>;
  attachToUser(
    userId: string,
    dto: TAttachUserInterestDto,
  ): Promise<TUserInterestWithDetails>;
  setUserInterests(
    userId: string,
    items: TAttachUserInterestDto[],
  ): Promise<TUserInterestWithDetails[]>;
  detachFromUser(userId: string, interestId: string): Promise<void>;
}
