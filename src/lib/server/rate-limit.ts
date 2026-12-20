import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { getHashedClientIp } from "./client-ip";
import { isDevelopment, isProductionDeployment } from "./env";
import { getRedisClient } from "./redis";

export type RateLimitWindow = "1 m" | "1 h" | "1 d";

export type RateLimitRule = {
  prefix: string;
  limit: number;
  window: RateLimitWindow;
  blockOnError?: boolean;
};

const limiters = new Map<string, Ratelimit>();

function getLimiter({ prefix, limit, window }: RateLimitRule): Ratelimit | null {
  const existing = limiters.get(prefix);
  if (existing) return existing;

  const redis = getRedisClient();
  if (!redis) return null;

  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix,
  });

  limiters.set(prefix, limiter);
  return limiter;
}

export async function consumeRateLimit(
  rule: RateLimitRule,
  identifier: string,
): Promise<{ allowed: boolean; unavailable: boolean }> {
  if (isDevelopment || !isProductionDeployment) {
    return { allowed: true, unavailable: false };
  }

  const blockOnError = rule.blockOnError ?? false;
  const limiter = getLimiter(rule);

  if (!limiter) {
    return { allowed: !blockOnError, unavailable: blockOnError };
  }

  try {
    const { success } = await limiter.limit(identifier);
    return { allowed: success, unavailable: false };
  } catch (error) {
    console.error(`[rate-limit:${rule.prefix}] check failed:`, error);
    return { allowed: !blockOnError, unavailable: blockOnError };
  }
}

const DEMO_CREATE_RULE: RateLimitRule = {
  prefix: "kanbamy:rl:demo-create",
  limit: 5,
  window: "1 h",
};

export async function checkDemoCreateRateLimit(): Promise<boolean> {
  const { allowed } = await consumeRateLimit(
    DEMO_CREATE_RULE,
    await getHashedClientIp(),
  );
  return allowed;
}
