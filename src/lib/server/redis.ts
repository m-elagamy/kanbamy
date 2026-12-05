import "server-only";

import { Redis } from "@upstash/redis";

let cachedRedis: Redis | null | undefined;

export function getRedisClient(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;

  const url =
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    console.warn("[redis] Missing Upstash/KV Redis environment variables.");
    cachedRedis = null;
    return cachedRedis;
  }

  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}
