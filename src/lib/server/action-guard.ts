import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import {
  requireWorkspaceAccess,
  type WorkspaceOwner,
} from "@/lib/auth/workspace-access";
import type { ServerActionResult } from "@/lib/types";
import { getRedisClient } from "./redis";

export type ActionGuardPreset = "read" | "write" | "ai";

const PRESET_CONFIG: Record<
  ActionGuardPreset,
  { limit: number; window: "1 m"; blockOnError: boolean }
> = {
  read: { limit: 60, window: "1 m", blockOnError: false },
  write: { limit: 60, window: "1 m", blockOnError: false },
  ai: { limit: 10, window: "1 m", blockOnError: true },
};

const RATE_LIMIT_EXCEEDED_MESSAGE =
  "Too many requests. Please wait a moment and try again.";
const SERVICE_UNAVAILABLE_MESSAGE =
  "AI is temporarily unavailable. Please try again later.";

const limiters = new Map<ActionGuardPreset, Ratelimit>();

function getLimiter(preset: ActionGuardPreset): Ratelimit | null {
  const existing = limiters.get(preset);
  if (existing) return existing;

  const redis = getRedisClient();
  if (!redis) return null;

  const { limit, window } = PRESET_CONFIG[preset];
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix: `kanbamy:rl:${preset}`,
  });

  limiters.set(preset, limiter);
  return limiter;
}

async function checkRateLimit(
  preset: ActionGuardPreset,
  ownerId: string,
): Promise<string | null> {
  const { blockOnError } = PRESET_CONFIG[preset];
  const limiter = getLimiter(preset);
  if (!limiter) {
    return blockOnError ? SERVICE_UNAVAILABLE_MESSAGE : null;
  }

  try {
    const { success } = await limiter.limit(ownerId);
    return success ? null : RATE_LIMIT_EXCEEDED_MESSAGE;
  } catch (error) {
    console.error(`[action-guard:${preset}] rate limit check failed:`, error);
    return blockOnError ? SERVICE_UNAVAILABLE_MESSAGE : null;
  }
}

export function withActionGuard<TArgs extends unknown[], TData>(
  preset: ActionGuardPreset,
  handler: (
    owner: WorkspaceOwner,
    ...args: TArgs
  ) => Promise<ServerActionResult<TData>>,
): (...args: TArgs) => Promise<ServerActionResult<TData>> {
  return async (...args: TArgs): Promise<ServerActionResult<TData>> => {
    const owner = await requireWorkspaceAccess();
    const errorMessage = await checkRateLimit(preset, owner.ownerId);

    if (errorMessage) {
      return { success: false, message: errorMessage };
    }

    return handler(owner, ...args);
  };
}
