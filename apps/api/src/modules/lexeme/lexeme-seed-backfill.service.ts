import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { AI_PATTERNS } from 'contracts';
import { firstValueFrom } from 'rxjs';
import type {
  TCheckCardCorrectnessDto,
  TCheckCardCorrectnessResultDto,
} from 'types';
import type { WordFrequency } from '../../../generated/prisma/enums';
import { AI_SERVICE } from '../app/app-microservices';
import { REDIS_KEYS } from '../infra/redis/redis.keys';
import { RedisService } from '../infra/redis/redis.service';
import { EN_CEFR_WORDLIST } from './data/en-cefr-wordlist';
import { LexemeRepository } from './lexeme.repository';
import { LexemeService } from './lexeme.service';
import {
  DATAMUSE_TOPICS,
  fetchDatamuseTopicWords,
} from './utils/datamuse-word-source';
import { normalizeWordInput } from './utils/normalize-word-input';

const DEFAULT_INTERVAL_MS = 10 * 60 * 1000;
const DEFAULT_BATCH_SIZE = 3;
const DEFAULT_DAILY_LIMIT = 100;
const TARGET_LANG = 'en';
const NATIVE_LANG = 'ru';

interface BackfillCandidate {
  lemma: string;
  frequency: WordFrequency;
  source: 'cefr-list' | 'datamuse';
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

@Injectable()
export class LexemeSeedBackfillService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(LexemeSeedBackfillService.name);
  private timer: NodeJS.Timeout | null = null;
  private topicCursor = 0;

  constructor(
    private readonly lexemeRepository: LexemeRepository,
    private readonly lexemeService: LexemeService,
    private readonly redisService: RedisService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
  ) {}

  onModuleInit(): void {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.LEXEME_BACKFILL_ENABLED === 'false'
    ) {
      return;
    }

    const intervalMs = parsePositiveInt(
      process.env.LEXEME_BACKFILL_INTERVAL_MS,
      DEFAULT_INTERVAL_MS,
    );

    this.timer = setInterval(() => {
      void this.runTick();
    }, intervalMs);
    this.timer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async pickPendingCandidates(
    batchSize: number,
  ): Promise<BackfillCandidate[]> {
    const coreLemmas = EN_CEFR_WORDLIST.map((entry) =>
      normalizeWordInput(entry.lemma),
    );
    const existingCore = await this.lexemeRepository.findExistingCompleteLemmas(
      TARGET_LANG,
      NATIVE_LANG,
      coreLemmas,
    );

    const selected: BackfillCandidate[] = EN_CEFR_WORDLIST.filter(
      (entry) => !existingCore.has(normalizeWordInput(entry.lemma)),
    )
      .slice(0, batchSize)
      .map((entry) => ({
        lemma: entry.lemma,
        frequency: entry.frequency,
        source: 'cefr-list' as const,
      }));

    if (selected.length >= batchSize) {
      return selected;
    }

    const needed = batchSize - selected.length;
    const selectedSet = new Set(
      selected.map((item) => normalizeWordInput(item.lemma)),
    );

    // Try up to 3 Datamuse topics per tick until we fill the batch
    for (let attempt = 0; attempt < 3 && selected.length < batchSize; attempt += 1) {
      const topic =
        DATAMUSE_TOPICS[this.topicCursor % DATAMUSE_TOPICS.length];
      this.topicCursor = (this.topicCursor + 1) % DATAMUSE_TOPICS.length;

      try {
        const fetched = await fetchDatamuseTopicWords(topic, 100);
        if (fetched.length === 0) continue;

        const existingApi =
          await this.lexemeRepository.findExistingCompleteLemmas(
            TARGET_LANG,
            NATIVE_LANG,
            fetched.map((item) => item.lemma),
          );

        for (const item of fetched) {
          if (selected.length >= batchSize) break;
          if (existingApi.has(item.lemma) || selectedSet.has(item.lemma)) {
            continue;
          }
          selectedSet.add(item.lemma);
          selected.push({
            lemma: item.lemma,
            frequency: item.frequency,
            source: 'datamuse',
          });
        }
      } catch (error) {
        this.logger.warn(
          `Datamuse fetch failed for topic "${topic}": ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    return selected.slice(0, selected.length || needed);
  }

  async runTick(): Promise<number> {
    try {
      const acquired = await this.redisService.setIfAbsentTyped(
        REDIS_KEYS.lexemeSeedBackfillLock,
        {},
        { lockedAt: Date.now() },
      );
      if (!acquired) return 0;

      const batchSize = parsePositiveInt(
        process.env.LEXEME_BACKFILL_BATCH_SIZE,
        DEFAULT_BATCH_SIZE,
      );
      const dailyLimit = parsePositiveInt(
        process.env.LEXEME_WORKER_DAILY_LIMIT,
        DEFAULT_DAILY_LIMIT,
      );

      const pending = await this.pickPendingCandidates(batchSize);
      if (pending.length === 0) return 0;

      const utcDate = new Date().toISOString().slice(0, 10);
      let addedCount = 0;

      for (const entry of pending) {
        const usedToday = await this.redisService.incrTyped(
          REDIS_KEYS.lexemeWorkerDailyQuota,
          { date: utcDate },
        );
        if (usedToday > dailyLimit) {
          this.logger.warn(
            `Daily autonomous lexeme worker quota (${dailyLimit}) reached — pausing seed backfill.`,
          );
          break;
        }

        const dto: TCheckCardCorrectnessDto = {
          content: entry.lemma,
          targetLanguageCode: TARGET_LANG,
          nativeLanguageCode: NATIVE_LANG,
          direction: 'TARGET_TO_NATIVE',
        };

        try {
          const aiResult = await firstValueFrom(
            this.aiClient.send<
              TCheckCardCorrectnessResultDto,
              TCheckCardCorrectnessDto
            >(AI_PATTERNS.CHECK_WORD_CORRECTNESS, dto),
          );

          await this.lexemeService.saveFromAi(
            entry.lemma,
            {
              ...aiResult,
              frequency: aiResult.frequency ?? entry.frequency,
            },
            { enqueueIllustrations: false },
          );
          addedCount += 1;
        } catch (error) {
          this.logger.warn(
            `Seed backfill failed for "${entry.lemma}" (${entry.source}): ${error instanceof Error ? error.message : String(error)}`,
          );
        }
      }

      if (addedCount > 0) {
        this.logger.log(
          `Seed backfill populated ${addedCount} EN->RU lexeme(s).`,
        );
      }

      return addedCount;
    } catch (error) {
      this.logger.warn(
        `Seed backfill tick failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 0;
    }
  }
}
