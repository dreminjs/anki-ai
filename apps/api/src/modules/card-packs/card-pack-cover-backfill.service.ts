import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  IMAGE_PATTERNS,
  type TGeneratedImageResult,
  type TGeneratePackCoverDto,
} from 'contracts';
import { firstValueFrom } from 'rxjs';
import { IMAGE_SERVICE } from '../app/app-microservices.js';
import { REDIS_KEYS } from '../infra/redis/redis.keys.js';
import { RedisService } from '../infra/redis/redis.service.js';
import { resolvePackCategoryTag } from './card-packs.mapper.js';
import { CardPacksRepository } from './card-packs.repository.js';

const INITIAL_DELAY_MS = 20_000;
const BACKFILL_INTERVAL_MS = 5 * 60 * 1000;
const BACKFILL_BATCH_SIZE = 3;
const DAILY_GLOBAL_IMAGE_CAP = 150;

function extractPackEnglishTitle(name: unknown, fallback: string): string {
  if (name && typeof name === 'object') {
    const record = name as Record<string, unknown>;
    if (typeof record.en === 'string' && record.en.trim()) {
      return record.en.trim();
    }
    if (typeof record.ru === 'string' && record.ru.trim()) {
      return record.ru.trim();
    }
  }
  return fallback;
}

@Injectable()
export class CardPackCoverBackfillService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(CardPackCoverBackfillService.name);
  private initialTimer: NodeJS.Timeout | null = null;
  private intervalTimer: NodeJS.Timeout | null = null;

  constructor(
    private readonly cardPacksRepository: CardPacksRepository,
    private readonly redisService: RedisService,
    @Inject(IMAGE_SERVICE) private readonly imageClient: ClientProxy,
  ) {}

  onModuleInit(): void {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.PACK_COVER_BACKFILL_ENABLED === 'false'
    ) {
      return;
    }

    this.initialTimer = setTimeout(() => {
      void this.runTick();
    }, INITIAL_DELAY_MS);
    this.initialTimer.unref?.();

    this.intervalTimer = setInterval(() => {
      void this.runTick();
    }, BACKFILL_INTERVAL_MS);
    this.intervalTimer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.initialTimer) {
      clearTimeout(this.initialTimer);
      this.initialTimer = null;
    }
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
  }

  async runTick(): Promise<void> {
    try {
      const acquired = await this.redisService.setIfAbsentTyped(
        REDIS_KEYS.packCoverBackfillLock,
        {},
        { lockedAt: Date.now() },
      );
      if (!acquired) return;

      const missing = await this.cardPacksRepository.findMissingCoverPacks(
        BACKFILL_BATCH_SIZE,
      );
      if (missing.length === 0) return;

      const utcDate = new Date().toISOString().slice(0, 10);
      let generatedCount = 0;

      for (const pack of missing) {
        const usedToday = await this.redisService.incrTyped(
          REDIS_KEYS.aiImageGenDailyQuota,
          { date: utcDate },
        );
        if (usedToday > DAILY_GLOBAL_IMAGE_CAP) {
          this.logger.warn(
            `Daily global image generation cap (${DAILY_GLOBAL_IMAGE_CAP}) reached — pausing pack cover backfill.`,
          );
          break;
        }

        const category = resolvePackCategoryTag({
          key: pack.key,
          categoryTag: pack.categoryTag,
          interest: pack.interest,
        });
        const sampleWords = pack.cardPackCards
          .map((item) => item.lexemeMeaning.word.trim())
          .filter(Boolean);

        const payload: TGeneratePackCoverDto = {
          packKey: pack.key,
          title: extractPackEnglishTitle(pack.name, pack.key),
          category,
          sampleWords,
          level: pack.level,
          aspectRatio: '1:1',
        };

        try {
          const result = await firstValueFrom(
            this.imageClient.send<TGeneratedImageResult, TGeneratePackCoverDto>(
              IMAGE_PATTERNS.GENERATE_PACK_COVER,
              payload,
            ),
          );
          if (result?.url) {
            await this.cardPacksRepository.updatePackCoverUrl(
              pack.id,
              result.url,
            );
            generatedCount += 1;
          }
        } catch (err) {
          this.logger.warn(
            `Failed to generate cover for pack "${pack.key}": ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }

      if (generatedCount > 0) {
        this.logger.log(
          `Generated ${generatedCount} curated pack cover(s) via backfill.`,
        );
      }
    } catch (error) {
      this.logger.warn(
        `Pack cover backfill tick failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
