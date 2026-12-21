import { Injectable } from '@nestjs/common';
import { CefrLevel, TextProgressStatus } from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ReviewService } from '../srs/review.service.js';

const QUIZ_PASS_THRESHOLD = 0.75;
const QUIZ_COOLDOWN_MS = 45_000;
const FAILED_ATTEMPTS_BEFORE_COOLDOWN = 2;

const textDetailInclude = {
  words: true,
  quizQuestions: {
    orderBy: { position: 'asc' as const },
  },
};

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

@Injectable()
export class TextsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reviewService: ReviewService,
  ) {}

  async listTexts(userId: string, level?: CefrLevel) {
    const texts = await this.prisma.text.findMany({
      where: level ? { level } : undefined,
      include: {
        words: { select: { word: true, lemma: true } },
        progresses: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: [{ isDaily: 'desc' }, { createdAt: 'desc' }],
    });

    return texts.map((text) => ({
      id: text.slug,
      dbId: text.id,
      title: text.title,
      teaser: text.teaser,
      topic: text.topic,
      languageCode: text.languageCode,
      level: text.level,
      readingMinutes: text.readingMinutes,
      coverUrl: text.coverUrl,
      isDaily: text.isDaily,
      unknownWords: text.words.map((item) => item.word),
      progress: text.progresses[0] ?? null,
    }));
  }

  async getDailyText(userId: string) {
    const daily = await this.prisma.text.findFirst({
      where: { isDaily: true },
      include: {
        words: { select: { word: true } },
        progresses: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (!daily) {
      return null;
    }

    return {
      id: daily.slug,
      dbId: daily.id,
      title: daily.title,
      teaser: daily.teaser,
      topic: daily.topic,
      languageCode: daily.languageCode,
      level: daily.level,
      readingMinutes: daily.readingMinutes,
      coverUrl: daily.coverUrl,
      isDaily: daily.isDaily,
      unknownWords: daily.words.map((item) => item.word),
      progress: daily.progresses[0] ?? null,
    };
  }

  async getTextByIdOrSlug(userId: string, idOrSlug: string) {
    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      include: {
        ...textDetailInclude,
        progresses: {
          where: { userId },
          take: 1,
        },
      },
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    const glossary: Record<
      string,
      {
        word: string;
        lemma: string;
        translation: string;
        partOfSpeech: string;
        explanation: string;
        example: string;
      }
    > = {};

    for (const item of text.words) {
      glossary[item.word.trim().toLowerCase()] = {
        word: item.word,
        lemma: item.lemma,
        translation: item.translation,
        partOfSpeech: item.partOfSpeech,
        explanation: item.explanation,
        example: item.example,
      };
    }

    return {
      id: text.slug,
      dbId: text.id,
      title: text.title,
      teaser: text.teaser,
      topic: text.topic,
      languageCode: text.languageCode,
      level: text.level,
      readingMinutes: text.readingMinutes,
      coverUrl: text.coverUrl,
      isDaily: text.isDaily,
      unknownWords: text.words.map((item) => item.word),
      paragraphs: text.paragraphs,
      glossary,
      quiz: text.quizQuestions.map((question) => ({
        id: question.id,
        question: question.question,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      })),
      openPrompt: {
        question: text.openQuestion ?? 'Summarize the story in your own words.',
        targetWords: text.openTargetWords,
        minWords: text.openMinWords,
      },
      progress: text.progresses[0] ?? null,
    };
  }

  async submitQuiz(
    userId: string,
    idOrSlug: string,
    answers: Array<{ questionId: string; selectedIndex: number }>,
  ) {
    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      include: textDetailInclude,
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    const existing = await this.prisma.textProgress.findUnique({
      where: {
        userId_textId: { userId, textId: text.id },
      },
    });

    const now = new Date();
    if (existing?.cooldownUntil && existing.cooldownUntil > now) {
      return {
        passed: false,
        onCooldown: true,
        cooldownUntil: existing.cooldownUntil.toISOString(),
        score: 0,
        correctCount: 0,
        totalCount: text.quizQuestions.length,
        wrongQuestionIds: [],
        boostedWordsCount: 0,
      };
    }

    const answerMap = new Map(
      answers.map((item) => [item.questionId, item.selectedIndex]),
    );

    const wrongQuestionIds: string[] = [];
    let correctCount = 0;

    for (const question of text.quizQuestions) {
      const selected = answerMap.get(question.id);
      if (selected === question.correctIndex) {
        correctCount += 1;
      } else {
        wrongQuestionIds.push(question.id);
      }
    }

    const totalCount = text.quizQuestions.length;
    const score = totalCount > 0 ? correctCount / totalCount : 1;
    const passed = score >= QUIZ_PASS_THRESHOLD;

    const failedAttempts = passed ? 0 : (existing?.failedAttempts ?? 0) + 1;
    const cooldownUntil =
      !passed && failedAttempts >= FAILED_ATTEMPTS_BEFORE_COOLDOWN
        ? new Date(now.getTime() + QUIZ_COOLDOWN_MS)
        : null;

    await this.prisma.textProgress.upsert({
      where: {
        userId_textId: { userId, textId: text.id },
      },
      create: {
        userId,
        textId: text.id,
        status: passed ? TextProgressStatus.PASSED : TextProgressStatus.UNREAD,
        bestScore: score,
        failedAttempts,
        cooldownUntil,
        passedAt: passed ? now : null,
      },
      update: {
        status:
          passed || existing?.status === TextProgressStatus.PASSED
            ? TextProgressStatus.PASSED
            : TextProgressStatus.UNREAD,
        bestScore: Math.max(existing?.bestScore ?? 0, score),
        failedAttempts,
        cooldownUntil,
        ...(passed && !existing?.passedAt ? { passedAt: now } : {}),
      },
    });

    const boostedWordsCount = passed
      ? await this.reviewService.boostWordsAfterQuiz(
          userId,
          text.words.map((item) => item.lemma),
        )
      : 0;

    return {
      passed,
      onCooldown: false,
      cooldownUntil: cooldownUntil?.toISOString() ?? null,
      score,
      correctCount,
      totalCount,
      wrongQuestionIds,
      boostedWordsCount,
    };
  }
}
