import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { REDIS_KEYS } from '../infra/redis/redis.keys';
import { RedisService } from '../infra/redis/redis.service';
import { LexemeRepository } from './lexeme.repository';
import { LexemeService } from './lexeme.service';

const BACKFILL_INTERVAL_MS = 10 * 60 * 1000;
const BACKFILL_BATCH_SIZE = 5;

@Injectable()
export class LexemeImageBackfillService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(LexemeImageBackfillService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly lexemeRepository: LexemeRepository,
    private readonly lexemeService: LexemeService,
    private readonly redisService: RedisService,
  ) {}

  onModuleInit(): void {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.IMAGE_BACKFILL_ENABLED === 'false'
    ) {
      return;
    }

    this.timer = setInterval(() => {
      void this.runTick();
    }, BACKFILL_INTERVAL_MS);
    this.timer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async runTick(): Promise<void> {
    try {
      const acquired = await this.redisService.setIfAbsentTyped(
        REDIS_KEYS.imageBackfillLock,
        {},
        { lockedAt: Date.now() },
      );
      if (!acquired) return;

      const missing =
        await this.lexemeRepository.findMissingImageMeanings(
          BACKFILL_BATCH_SIZE,
        );
      if (missing.length === 0) return;

      const byLang = new Map<string, typeof missing>();
      for (const item of missing) {
        const lang = item.lexeme.targetLanguageCode;
        const list = byLang.get(lang) ?? [];
        list.push(item);
        byLang.set(lang, list);
      }

      for (const [languageCode, items] of byLang.entries()) {
        await this.lexemeService.enqueueWordIllustrations(
          languageCode,
          items.map((item) => ({
            id: item.id,
            word: item.word,
            meaning: item.translation,
            example: item.example,
            partOfSpeech: item.partOfSpeech,
          })),
        );
      }

      this.logger.log(
        `Enqueued ${missing.length} missing word illustration(s) for backfill.`,
      );
    } catch (error) {
      this.logger.warn(
        `Image backfill tick failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
