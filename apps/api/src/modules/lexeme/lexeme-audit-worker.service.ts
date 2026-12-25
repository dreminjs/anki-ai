import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  AI_PATTERNS,
  type TAuditLexemeDto,
  type TAuditLexemeResult,
} from 'contracts';
import { firstValueFrom } from 'rxjs';
import {
  AuditConfidence,
  LexemeAuditStatus,
  LexemeAuditTrigger,
} from '../../../generated/prisma/enums';
import { AI_SERVICE } from '../app/app-microservices';
import { REDIS_KEYS } from '../infra/redis/redis.keys';
import { RedisService } from '../infra/redis/redis.service';
import { LexemeRepository } from './lexeme.repository';
import { detectLexemeIssues } from './utils/lexeme-audit-checks';

export const CURRENT_LEXEME_AUDIT_VERSION = 1;

const DEFAULT_INTERVAL_MS = 10 * 60 * 1000;
const DEFAULT_BATCH_SIZE = 3;
const DEFAULT_DAILY_LIMIT = 100;
const TARGET_LANG = 'en';
const NATIVE_LANG = 'ru';

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function mapConfidence(
  confidence: TAuditLexemeResult['confidence'],
): AuditConfidence {
  if (confidence === 'high') return AuditConfidence.HIGH;
  if (confidence === 'medium') return AuditConfidence.MEDIUM;
  return AuditConfidence.LOW;
}

@Injectable()
export class LexemeAuditWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(LexemeAuditWorkerService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly lexemeRepository: LexemeRepository,
    private readonly redisService: RedisService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
  ) {}

  onModuleInit(): void {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.LEXEME_AUDIT_ENABLED === 'false'
    ) {
      return;
    }

    const intervalMs = parsePositiveInt(
      process.env.LEXEME_AUDIT_INTERVAL_MS,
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

  async runTick(): Promise<number> {
    try {
      const acquired = await this.redisService.setIfAbsentTyped(
        REDIS_KEYS.lexemeAuditLock,
        {},
        { lockedAt: Date.now() },
      );
      if (!acquired) return 0;

      const batchSize = parsePositiveInt(
        process.env.LEXEME_AUDIT_BATCH_SIZE,
        DEFAULT_BATCH_SIZE,
      );
      const dailyLimit = parsePositiveInt(
        process.env.LEXEME_WORKER_DAILY_LIMIT,
        DEFAULT_DAILY_LIMIT,
      );

      const candidates = await this.lexemeRepository.findLexemesPendingAudit({
        targetLanguageCode: TARGET_LANG,
        nativeLanguageCode: NATIVE_LANG,
        currentAuditVersion: CURRENT_LEXEME_AUDIT_VERSION,
        limit: batchSize,
      });

      if (candidates.length === 0) return 0;

      const utcDate = new Date().toISOString().slice(0, 10);
      let auditedCount = 0;

      for (const lexeme of candidates) {
        const usedToday = await this.redisService.incrTyped(
          REDIS_KEYS.lexemeWorkerDailyQuota,
          { date: utcDate },
        );
        if (usedToday > dailyLimit) {
          this.logger.warn(
            `Daily autonomous lexeme worker quota (${dailyLimit}) reached — pausing audit.`,
          );
          break;
        }

        const detectedIssues = detectLexemeIssues(lexeme);
        const dto: TAuditLexemeDto = {
          lemma: lexeme.lemma,
          targetLanguageCode: lexeme.targetLanguageCode,
          nativeLanguageCode: lexeme.nativeLanguageCode,
          frequency: lexeme.frequency,
          detectedIssues,
          meanings: lexeme.meanings.map((meaning) => ({
            id: meaning.id,
            word: meaning.word,
            translation: meaning.translation,
            partOfSpeech: meaning.partOfSpeech,
            cefrLevel: meaning.cefrLevel,
            explanation: meaning.explanation,
            explanationTranslation: meaning.explanationTranslation,
            synonyms: meaning.synonyms,
            example: meaning.example,
            exampleTranslation: meaning.exampleTranslation,
            ipa: meaning.ipa,
          })),
        };

        try {
          const result = await firstValueFrom(
            this.aiClient.send<TAuditLexemeResult, TAuditLexemeDto>(
              AI_PATTERNS.AUDIT_LEXEME,
              dto,
            ),
          );

          const hasChanges =
            result.status === 'fix' &&
            (result.patches.length > 0 || result.frequency !== undefined);

          const status = !hasChanges
            ? LexemeAuditStatus.OK
            : result.confidence === 'high'
              ? LexemeAuditStatus.APPLIED
              : LexemeAuditStatus.NEEDS_REVIEW;

          await this.lexemeRepository.applyAuditOutcome({
            lexemeId: lexeme.id,
            currentAuditVersion: CURRENT_LEXEME_AUDIT_VERSION,
            trigger: LexemeAuditTrigger.SCHEDULED_AUDIT,
            status,
            confidence: mapConfidence(result.confidence),
            reason: result.reason,
            beforeJson: {
              frequency: lexeme.frequency,
              detectedIssues,
              meanings: dto.meanings,
            },
            afterJson: hasChanges
              ? {
                  frequency: result.frequency,
                  patches: result.patches,
                }
              : undefined,
            frequency: result.frequency,
            patches: result.patches,
          });

          auditedCount += 1;
        } catch (error) {
          this.logger.warn(
            `Audit failed for lexeme "${lexeme.lemma}": ${error instanceof Error ? error.message : String(error)}`,
          );
        }
      }

      if (auditedCount > 0) {
        this.logger.log(`Audited ${auditedCount} EN->RU lexeme(s).`);
      }

      return auditedCount;
    } catch (error) {
      this.logger.warn(
        `Lexeme audit tick failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 0;
    }
  }
}
