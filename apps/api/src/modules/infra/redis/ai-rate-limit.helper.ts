import {
  BadRequestError,
  TooManyRequestsError,
} from '../../../classes/app.error.js';
import { REDIS_KEYS } from './redis.keys.js';
import type { RedisService } from './redis.service.js';

export const AI_WRITING_MAX_CHARS = 1200;
export const AI_WRITING_MAX_WORDS = 200;
export const AI_WRITING_MIN_WORDS = 3;
export const AI_WRITING_COOLDOWN_SECONDS = 10;
export const AI_WRITING_DAILY_LIMIT = 20;

const REPEATED_CHAR_REGEX = /(.)\1{9,}/;

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getSecondsUntilNextUtcDay(): number {
  const now = new Date();
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
  );
  return Math.max(60, Math.ceil((nextMidnight - now.getTime()) / 1000));
}

function validateWritingInput(rawText: string): string {
  const trimmed = rawText.trim();

  if (trimmed.length > AI_WRITING_MAX_CHARS) {
    throw new BadRequestError(
      `Ответ слишком длинный (максимум ${AI_WRITING_MAX_CHARS} символов).`,
    );
  }

  const words = trimmed ? trimmed.split(/\s+/) : [];
  if (words.length < AI_WRITING_MIN_WORDS) {
    throw new BadRequestError(
      `Напиши хотя бы ${AI_WRITING_MIN_WORDS} слова для проверки.`,
    );
  }

  if (words.length > AI_WRITING_MAX_WORDS) {
    throw new BadRequestError(
      `Ответ слишком длинный (максимум ${AI_WRITING_MAX_WORDS} слов).`,
    );
  }

  if (REPEATED_CHAR_REGEX.test(trimmed)) {
    throw new BadRequestError('Похоже на спам-текст. Напиши осмысленный ответ.');
  }

  if (words.length >= 6) {
    const uniqueRatio =
      new Set(words.map((w) => w.toLowerCase())).size / words.length;
    if (uniqueRatio < 0.25) {
      throw new BadRequestError(
        'Похоже на повторяющийся текст. Напиши осмысленный ответ.',
      );
    }
  }

  return trimmed;
}

export async function enforceAiWritingTokenomics(
  redisService: RedisService,
  userId: string,
  rawText: string,
  scope: 'story-open-answer' | 'daily-question',
): Promise<string> {
  const trimmed = validateWritingInput(rawText);

  const acquiredCooldown = await redisService.setIfAbsentTyped(
    REDIS_KEYS.aiReviewCooldown,
    { userId, scope },
    { lockedAt: Date.now() },
    AI_WRITING_COOLDOWN_SECONDS,
  );

  if (!acquiredCooldown) {
    throw new TooManyRequestsError(
      `Подожди ${AI_WRITING_COOLDOWN_SECONDS} сек. перед следующей отправкой.`,
    );
  }

  const usedToday = await redisService.incrTyped(
    REDIS_KEYS.aiReviewDailyQuota,
    { userId, date: getUtcDateKey() },
    getSecondsUntilNextUtcDay(),
  );

  if (usedToday > AI_WRITING_DAILY_LIMIT) {
    throw new TooManyRequestsError(
      `Дневной лимит AI-проверок (${AI_WRITING_DAILY_LIMIT}) исчерпан. Попробуй завтра.`,
    );
  }

  return trimmed;
}
