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
} as const;
