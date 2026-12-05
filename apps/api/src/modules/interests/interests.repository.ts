import { Injectable } from '@nestjs/common';
import {
  IInterestsRepository,
  interestWithCategoryInclude,
  MAX_USER_INTERESTS,
  TInterestWithCategory,
  TUserInterestWithDetails,
  userInterestInclude,
} from './interests.interface.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  TAttachUserInterestDto,
  TCreateInterestDto,
  TUpdateInterestDto,
} from 'types';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../classes/app.error.js';

@Injectable()
export class InterestsRepository implements IInterestsRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(): Promise<TInterestWithCategory[]> {
    return this.prisma.interest.findMany({
      include: interestWithCategoryInclude,
    });
  }

  async findById(id: string): Promise<TInterestWithCategory | null> {
    return this.prisma.interest.findUnique({
      where: { id },
      include: interestWithCategoryInclude,
    });
  }

  async findByUserId(userId: string): Promise<TUserInterestWithDetails[]> {
    return this.prisma.userInterest.findMany({
      where: { userId },
      include: userInterestInclude,
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(dto: TCreateInterestDto): Promise<TInterestWithCategory> {
    return this.prisma.interest.create({
      data: {
        name: dto.name,
        key: dto.key,
        interestCategory: {
          connect: { id: dto.interestCategoryId },
        },
      },
      include: interestWithCategoryInclude,
    });
  }

  async update(
    id: string,
    dto: TUpdateInterestDto,
  ): Promise<TInterestWithCategory> {
    return this.prisma.interest.update({
      where: { id },
      data: {
        name: dto.name,
        key: dto.key,
        ...(dto.interestCategoryId
          ? {
            interestCategory: {
              connect: { id: dto.interestCategoryId },
            },
          }
          : {}),
      },
      include: interestWithCategoryInclude,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.interest.delete({
      where: { id },
    });
  }

  async attachToUser(
    userId: string,
    dto: TAttachUserInterestDto,
  ): Promise<TUserInterestWithDetails> {
    return this.prisma.$transaction(async (tx) => {
      const interest = await tx.interest.findUnique({
        where: { id: dto.interestId },
        select: { id: true },
      });
      if (!interest) {
        throw new NotFoundError('Interest');
      }

      const existing = await tx.userInterest.findFirst({
        where: { userId, interestId: dto.interestId },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictError('Interest is already attached to user');
      }

      const currentCount = await tx.userInterest.count({
        where: { userId },
      });
      if (currentCount >= MAX_USER_INTERESTS) {
        throw new BadRequestError(
          `User cannot have more than ${MAX_USER_INTERESTS} interests`,
        );
      }

      return tx.userInterest.create({
        data: {
          userId,
          interestId: dto.interestId,
        },
        include: userInterestInclude,
      });
    });
  }

  async setUserInterests(
    userId: string,
    items: TAttachUserInterestDto[],
  ): Promise<TUserInterestWithDetails[]> {
    return this.prisma.$transaction(async (tx) => {
      if (items.length > 0) {
        const ids = items.map((item) => item.interestId);
        const found = await tx.interest.findMany({
          where: { id: { in: ids } },
          select: { id: true },
        });
        if (found.length !== ids.length) {
          throw new NotFoundError('Interest');
        }
      }

      await tx.userInterest.deleteMany({
        where: { userId },
      });

      if (items.length > 0) {
        await tx.userInterest.createMany({
          data: items.map((item) => ({
            userId,
            interestId: item.interestId,
          })),
        });
      }

      return tx.userInterest.findMany({
        where: { userId },
        include: userInterestInclude,
        orderBy: { createdAt: 'asc' },
      });
    });
  }

  async detachFromUser(userId: string, interestId: string): Promise<void> {
    const result = await this.prisma.userInterest.deleteMany({
      where: { userId, interestId },
    });
    if (result.count === 0) {
      throw new NotFoundError('UserInterest');
    }
  }
}
