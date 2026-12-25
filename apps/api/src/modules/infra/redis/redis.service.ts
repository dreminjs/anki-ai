import { InjectRedis } from '@nestjs-redis/client';
import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import type { RedisKeyDef } from './redis.keys.js';

@Injectable()
export class RedisService {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const payload = JSON.stringify(value);
    if (ttlSeconds && ttlSeconds > 0) {
      await this.redis.set(key, payload, 'EX', ttlSeconds);
    } else {
      await this.redis.set(key, payload);
    }
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  /**
   * Typed key helpers backed by `REDIS_KEYS`.
   */
  async getTyped<TParams, TValue>(
    def: RedisKeyDef<TParams, TValue>,
    params: TParams,
  ): Promise<TValue | null> {
    return this.get<TValue>(def.build(params));
  }

  async setTyped<TParams, TValue>(
    def: RedisKeyDef<TParams, TValue>,
    params: TParams,
    value: TValue,
    ttlSeconds: number = def.ttlSeconds,
  ): Promise<void> {
    await this.set(def.build(params), value, ttlSeconds);
  }

  /**
   * Atomically sets a typed key only if it does not already exist (`SET ... EX ttl NX`).
   * Returns `true` when the key was created, `false` when it already existed.
   */
  async setIfAbsentTyped<TParams, TValue>(
    def: RedisKeyDef<TParams, TValue>,
    params: TParams,
    value: TValue,
    ttlSeconds: number = def.ttlSeconds,
  ): Promise<boolean> {
    const payload = JSON.stringify(value);
    const result =
      ttlSeconds > 0
        ? await this.redis.set(def.build(params), payload, 'EX', ttlSeconds, 'NX')
        : await this.redis.set(def.build(params), payload, 'NX');
    return result === 'OK';
  }

  async delTyped<TParams, TValue>(
    def: RedisKeyDef<TParams, TValue>,
    params: TParams,
  ): Promise<void> {
    await this.del(def.build(params));
  }

  /**
   * Atomically increments a typed integer counter and sets TTL on first hit.
   */
  async incrTyped<TParams>(
    def: RedisKeyDef<TParams, number>,
    params: TParams,
    ttlSeconds: number = def.ttlSeconds,
  ): Promise<number> {
    const key = def.build(params);
    const count = await this.redis.incr(key);
    if (count === 1 && ttlSeconds > 0) {
      await this.redis.expire(key, ttlSeconds);
    }
    return count;
  }
}
