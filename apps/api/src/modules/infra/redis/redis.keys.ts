/**
 * Production typed Redis key registry.
 * Every key binds its exact parameter shape, value type, and default TTL
 * so callers cannot mismatch key names or payload types at compile time.
 */
export interface RedisKeyDef<TParams, TValue> {
  readonly prefix: string;
  readonly ttlSeconds: number;
  readonly build: (params: TParams) => string;
  /** Phantom type marker for compile-time inference of the stored value type. */
  readonly __value?: TValue;
}

function defineRedisKey<TParams, TValue>(
  prefix: string,
  ttlSeconds: number,
  build: (params: TParams) => string,
): RedisKeyDef<TParams, TValue> {
  return { prefix, ttlSeconds, build };
}

export const REDIS_KEYS = {
  /** Deduplicates story views per user for 24h so refreshes don't inflate counters. */
  textView: defineRedisKey<{ userId: string; textId: string }, { viewedAt: string }>(
    'text:view',
    60 * 60 * 24,
    ({ userId, textId }) => `text:view:${userId}:${textId}`,
  ),
  /** Short cooldown between AI writing evaluations per user to stop spam bursts. */
  aiReviewCooldown: defineRedisKey<{ userId: string; scope: string }, { lockedAt: number }>(
    'ai:review:cooldown',
    10,
    ({ userId, scope }) => `ai:review:cooldown:${scope}:${userId}`,
  ),
  /** Daily counter of AI writing evaluations per user for tokenomics protection. */
  aiReviewDailyQuota: defineRedisKey<{ userId: string; date: string }, number>(
    'ai:review:daily',
    60 * 60 * 24,
    ({ userId, date }) => `ai:review:daily:${userId}:${date}`,
  ),
  /** Short cooldown per user+card when reporting/rephrasing a translation. */
  rephraseTranslationCooldown: defineRedisKey<
    { userId: string; cardId: string },
    { lockedAt: number }
  >(
    'card:rephrase:cooldown',
    8,
    ({ userId, cardId }) => `card:rephrase:cooldown:${userId}:${cardId}`,
  ),
  /** Daily cap of translation reports per user to prevent abuse / LLM drain. */
  rephraseTranslationDailyQuota: defineRedisKey<
    { userId: string; date: string },
    number
  >(
    'card:rephrase:daily',
    60 * 60 * 24,
    ({ userId, date }) => `card:rephrase:daily:${userId}:${date}`,
  ),
  /** Daily cap of new (uncached) AI word lookups per user. */
  aiCheckWordDailyQuota: defineRedisKey<{ userId: string; date: string }, number>(
    'ai:check-word:daily',
    60 * 60 * 24,
    ({ userId, date }) => `ai:check-word:daily:${userId}:${date}`,
  ),
  /** Global daily cap of auto-generated word illustrations (protects Cloudflare free tier). */
  aiImageGenDailyQuota: defineRedisKey<{ date: string }, number>(
    'ai:image-gen:daily',
    60 * 60 * 24,
    ({ date }) => `ai:image-gen:daily:${date}`,
  ),
  /** Distributed lock so only one API replica runs the image backfill tick. */
  imageBackfillLock: defineRedisKey<Record<string, never>, { lockedAt: number }>(
    'image:backfill:lock',
    60 * 9,
    () => 'image:backfill:lock',
  ),
  /** Distributed lock so only one API replica runs the curated pack cover backfill tick. */
  packCoverBackfillLock: defineRedisKey<
    Record<string, never>,
    { lockedAt: number }
  >(
    'pack:cover-backfill:lock',
    60 * 4,
    () => 'pack:cover-backfill:lock',
  ),
  /** Distributed lock so only one API replica runs the CEFR lexeme seed backfill tick. */
  lexemeSeedBackfillLock: defineRedisKey<
    Record<string, never>,
    { lockedAt: number }
  >(
    'lexeme:seed-backfill:lock',
    60 * 9,
    () => 'lexeme:seed-backfill:lock',
  ),
  /** Distributed lock so only one API replica runs the autonomous lexeme audit tick. */
  lexemeAuditLock: defineRedisKey<Record<string, never>, { lockedAt: number }>(
    'lexeme:audit:lock',
    60 * 9,
    () => 'lexeme:audit:lock',
  ),
  /** Global daily cap of autonomous LLM calls made by lexeme backfill/audit workers. */
  lexemeWorkerDailyQuota: defineRedisKey<{ date: string }, number>(
    'lexeme:worker:daily',
    60 * 60 * 24,
    ({ date }) => `lexeme:worker:daily:${date}`,
  ),
} as const;
