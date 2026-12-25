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
} as const;
