import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  TCreateUserLanguageDto,
  TUpdateUserLanguageDto,
} from 'types';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../classes/app.error.js';

@Injectable()
export class UserLanguageService {
  constructor(private readonly prisma: PrismaService) { }

  async findAvailableLanguages() {
    return this.prisma.language.findMany({
      orderBy: { code: 'asc' },
    });
  }

  async findAllByUserId(userId: string) {
    return this.prisma.userLanguage.findMany({
      where: { userId },
      include: { language: true },
    });
  }

  async findActiveByUserId(userId: string) {
    return this.prisma.userLanguage.findFirst({
      where: { userId },
      select: { id: true, dailyRepeatWordsLimit: true },
    });
  }

  async findByCodeAndUser(userId: string, languageCode: string) {
    const normalizedCode = languageCode.trim().toLowerCase();
    return this.prisma.userLanguage.findFirst({
      where: {
        userId,
        language: { code: normalizedCode },
      },
      include: { language: { select: { code: true } } },
    });
  }

  async findByIdAndUser(userId: string, userLanguageId: string) {
    return this.prisma.userLanguage.findFirst({
      where: { id: userLanguageId, userId },
      include: { language: { select: { code: true } } },
    });
  }

  async findProfileByUser(userId: string, userLanguageId?: string) {
    return this.prisma.userLanguage.findFirst({
      where: userLanguageId ? { id: userLanguageId, userId } : { userId },
      include: { language: { select: { code: true } } },
    });
  }

  async addLevelPoints(userLanguageId: string, points: number) {
    return this.prisma.userLanguage.update({
      where: { id: userLanguageId },
      data: {
        levelPoints: { increment: points },
        lastActiveDay: new Date(),
      },
    });
  }

  async create(userId: string, dto: TCreateUserLanguageDto) {
    const language = await this.prisma.language.findUnique({
      where: { id: dto.languageId },
      select: { id: true },
    });
    if (!language) {
      throw new NotFoundError('Language');
    }

    const existing = await this.prisma.userLanguage.findFirst({
      where: { userId, languageId: dto.languageId },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictError('Language is already configured for user');
    }

    return this.prisma.userLanguage.create({
      data: {
        userId,
        languageId: dto.languageId,
        selfReportedLevel: dto.selfAssessed,
        dailyRepeatWordsLimit: dto.dailyRepeatWordsLimit,
      },
      include: { language: true },
    });
  }

  async update(
    userId: string,
    languageId: string,
    dto: TUpdateUserLanguageDto,
  ) {
    if (
      dto.selfAssessed === undefined &&
      dto.dailyRepeatWordsLimit === undefined
    ) {
      throw new BadRequestError(
        'At least one of selfAssessed or dailyRepeatWordsLimit must be provided',
      );
    }

    const existing = await this.prisma.userLanguage.findFirst({
      where: { userId, languageId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError('UserLanguage');
    }

    return this.prisma.userLanguage.update({
      where: { id: existing.id },
      data: {
        selfReportedLevel: dto.selfAssessed,
        dailyRepeatWordsLimit: dto.dailyRepeatWordsLimit,
      },
      include: { language: true },
    });
  }

  async remove(userId: string, languageId: string): Promise<void> {
    const result = await this.prisma.userLanguage.deleteMany({
      where: { userId, languageId },
    });
    if (result.count === 0) {
      throw new NotFoundError('UserLanguage');
    }
  }
}
