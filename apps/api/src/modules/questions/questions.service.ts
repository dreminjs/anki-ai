import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listDailyQuestions() {
    const rows = await this.prisma.dailyQuestion.findMany({
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    return rows.map((row) => ({
      id: row.slug,
      dbId: row.id,
      question: row.question,
      level: row.level,
      starterHint: row.starterHint,
    }));
  }

  async submitAnswer(userId: string, questionIdOrSlug: string, answer: string) {
    const trimmed = answer.trim();
    const question = await this.prisma.dailyQuestion.findFirst({
      where: isUuid(questionIdOrSlug)
        ? { id: questionIdOrSlug }
        : { slug: questionIdOrSlug },
    });

    if (!question) {
      throw new NotFoundError('DailyQuestion');
    }

    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

    return this.prisma.dailyQuestionAnswer.create({
      data: {
        userId,
        questionId: question.id,
        answer: trimmed,
        wordCount,
      },
    });
  }
}
