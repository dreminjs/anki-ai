import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  IUserRepository,
  TUserWithInfo,
  userWithInfoInclude,
} from './user.interface.js';
import {
  TCreateUserDto,
  TCreateUserInfoDto,
} from './types/create-user.types.js';
import {
  TUpdateUserDto,
  TUpdateUserInfoDto,
} from './types/update-user.types.js';
import {
  CodeType,
  User,
  UserCardStatus,
  VerificationCode,
} from '../../../generated/prisma/client.js';
import type { TSetupUserDto } from 'types';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../classes/app.error.js';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findOneById(userId: string): Promise<TUserWithInfo | null> {
    return this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: userWithInfoInclude,
    });
  }

  async findOneByEmail(email: string): Promise<TUserWithInfo | null> {
    return this.prisma.user.findUnique({
      where: {
        email,
      },
      include: userWithInfoInclude,
    });
  }

  async createOne(dto: TCreateUserDto): Promise<TUserWithInfo> {
    return this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash: dto.passwordHash,
        emailConfirmed: dto.emailConfirmed,
      },
      include: userWithInfoInclude,
    });
  }

  async updateOneById(
    dto: TUpdateUserDto,
    userId: string,
  ): Promise<TUserWithInfo> {
    return this.prisma.user.update({
      data: {
        email: dto.email,
        passwordHash: dto.passwordHash,
        emailConfirmed: dto.emailConfirmed,
      },
      where: {
        id: userId,
      },
      include: userWithInfoInclude,
    });
  }

  async createUserInfo(
    dto: TCreateUserInfoDto,
    userId: string,
  ): Promise<TUserWithInfo> {
    return this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        userInfo: {
          create: {
            username: dto.username,
            nativeLanguage: {
              connect: {
                id: dto.nativeLanguageId,
              },
            },
            timezone: dto.timezone,
            uiLocale: dto.uiLocale,
            reminderTime: dto.reminderTime,
          },
        },
      },
      include: userWithInfoInclude,
    });
  }

  async findOneByCode(code: string): Promise<User | null> {
    return await this.prisma.user.findFirst({
      where: {
        verificationCode: {
          code,
        },
      },
    });
  }

  async updateUserInfo(
    dto: TUpdateUserInfoDto,
    userId: string,
  ): Promise<TUserWithInfo> {
    return this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        userInfo: {
          update: {
            username: dto.username,
            affectionateName: dto.affectionateName,
            ...(dto.nativeLanguageId
              ? {
                nativeLanguage: {
                  connect: {
                    id: dto.nativeLanguageId,
                  },
                },
              }
              : {}),
            timezone: dto.timezone,
            uiLocale: dto.uiLocale,
            reminderTime: dto.reminderTime,
          },
        },
      },
      include: userWithInfoInclude,
    });
  }

  async updateAffectionateName(
    userId: string,
    affectionateName: string,
  ): Promise<void> {
    await this.prisma.userInfo.updateMany({
      where: { userId },
      data: { affectionateName },
    });
  }

  async setupProfile(
    userId: string,
    dto: TSetupUserDto,
  ): Promise<TUserWithInfo> {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          emailConfirmed: true,
          userInfo: { select: { id: true } },
        },
      });
      if (!user) {
        throw new NotFoundError('User');
      }
      if (!user.emailConfirmed) {
        throw new ForbiddenError(
          'Email must be confirmed before profile setup',
        );
      }
      if (user.userInfo) {
        throw new ConflictError('User profile is already set up');
      }

      const languageIds = Array.from(
        new Set([dto.nativeLanguageId, dto.learningLanguage.languageId]),
      );
      const starterPackIds = Array.from(
        new Set((dto.starterPacks ?? []).map((pack) => pack.cardPackId)),
      );

      const languagesPromise = tx.language.findMany({
        where: { id: { in: languageIds } },
        select: { id: true },
      });
      const interestsPromise = tx.interest.findMany({
        where: { id: { in: dto.userInterests } },
        select: { id: true },
      });

      const starterPacksPromise =
        starterPackIds.length > 0
          ? tx.cardPack.findMany({
            where: { id: { in: starterPackIds } },
            include: {
              cardPackCards: {
                include: {
                  lexemeMeaning: {
                    include: {
                      lexeme: { select: { lemma: true } },
                    },
                  },
                },
              },
            },
          })
          : Promise.resolve([]);

      const [languages, interests, foundPacks] = await Promise.all([
        languagesPromise,
        interestsPromise,
        starterPacksPromise,
      ]);

      if (languages.length !== languageIds.length) {
        throw new NotFoundError('Language');
      }
      if (interests.length !== dto.userInterests.length) {
        throw new NotFoundError('Interest');
      }

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          userInfo: {
            create: {
              username: dto.username,
              nativeLanguage: {
                connect: { id: dto.nativeLanguageId },
              },
              timezone: dto.timezone,
              uiLocale: dto.uiLocale,
              reminderTime: dto.reminderTime,
            },
          },
          userLanguages: {
            create: {
              languageId: dto.learningLanguage.languageId,
              selfReportedLevel: dto.learningLanguage.selfAssessed,
              dailyRepeatWordsLimit: dto.learningLanguage.dailyRepeatWordsLimit,
            },
          },
          userInterestes: {
            create: dto.userInterests.map((interestId) => ({
              interestId,
            })),
          },
        },
        include: {
          ...userWithInfoInclude,
          userLanguages: {
            where: { languageId: dto.learningLanguage.languageId },
            select: { id: true, languageId: true },
          },
        },
      });

      const createdUserLanguage = updatedUser.userLanguages[0];
      if (createdUserLanguage && foundPacks.length > 0) {
        const excludedByPack = new Map<string, Set<string>>(
          (dto.starterPacks ?? []).map((item) => [
            item.cardPackId,
            new Set(item.excludedCardIds ?? []),
          ]),
        );

        const seenMeaningIds = new Set<string>();
        const cardsToCreate: Array<{
          userLanguageId: string;
          lexemeMeaningId: string;
          languageId: string;
          word: string;
          meaning: string;
          status: UserCardStatus;
          userId: string;
        }> = [];

        for (const pack of foundPacks) {
          if (pack.languageId !== createdUserLanguage.languageId) continue;
          const excluded = excludedByPack.get(pack.id);

          for (const item of pack.cardPackCards) {
            const meaning = item.lexemeMeaning;
            if (excluded?.has(meaning.id) || seenMeaningIds.has(meaning.id)) {
              continue;
            }
            seenMeaningIds.add(meaning.id);
            cardsToCreate.push({
              userLanguageId: createdUserLanguage.id,
              lexemeMeaningId: meaning.id,
              languageId: pack.languageId,
              word: meaning.lexeme.lemma,
              meaning: meaning.translation,
              status: UserCardStatus.NEW,
              userId,
            });
          }
        }

        if (cardsToCreate.length > 0) {
          await tx.userCard.createMany({
            data: cardsToCreate,
            skipDuplicates: true,
          });
        }
      }

      const { userLanguages: _userLanguages, ...userWithInfo } = updatedUser;
      return userWithInfo;
    });
  }

  async saveVerificationCode(
    userId: string,
    code: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.prisma.verificationCode.upsert({
      where: { userId },
      create: {
        userId,
        code,
        type: CodeType.VERIFICATION_EMAIL,
        expiresAt,
      },
      update: {
        code,
        type: CodeType.VERIFICATION_EMAIL,
        createdAt: new Date(),
        expiresAt,
      },
    });
  }

  async findVerificationCodeByUserId(
    userId: string,
  ): Promise<VerificationCode | null> {
    return this.prisma.verificationCode.findUnique({
      where: { userId },
    });
  }

  async confirmEmailByCode(code: string): Promise<TUserWithInfo> {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.verificationCode.findFirst({
        where: {
          code,
          type: CodeType.VERIFICATION_EMAIL,
        },
      });

      if (!record) {
        throw new NotFoundError('Verification code');
      }

      if (record.expiresAt < new Date()) {
        throw new BadRequestError('Verification code has expired');
      }

      const user = await tx.user.update({
        where: { id: record.userId },
        data: { emailConfirmed: true },
        include: userWithInfoInclude,
      });

      await tx.verificationCode.delete({
        where: { id: record.id },
      });

      return user;
    });
  }
}
