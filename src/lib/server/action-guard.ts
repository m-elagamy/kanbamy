import "server-only";

import {
  requireWorkspaceAccess,
  type WorkspaceOwner,
} from "@/lib/auth/workspace-access";
import type { ServerActionResult } from "@/lib/types";
import { consumeRateLimit, type RateLimitRule } from "./rate-limit";

export type ActionType = "read" | "write" | "ai";

const ACTION_RATE_LIMITS: Record<ActionType, RateLimitRule> = {
  read: { prefix: "kanbamy:rl:read", limit: 60, window: "1 m", blockOnError: false },
  write: { prefix: "kanbamy:rl:write", limit: 60, window: "1 m", blockOnError: false },
  ai: { prefix: "kanbamy:rl:ai", limit: 10, window: "1 m", blockOnError: true },
};

const DEMO_AI_RATE_LIMIT: RateLimitRule = {
  prefix: "kanbamy:rl:ai-demo",
  limit: 6,
  window: "1 m",
  blockOnError: true,
};

const AI_GLOBAL_DAILY_RULE: RateLimitRule = {
  prefix: "kanbamy:rl:ai-global",
  limit: 2000,
  window: "1 d",
  blockOnError: true,
};

const RATE_LIMIT_EXCEEDED_MESSAGE =
  "Too many requests. Please wait a moment and try again.";
const SERVICE_UNAVAILABLE_MESSAGE =
  "AI is temporarily unavailable. Please try again later.";

export function withActionGuard<TArgs extends unknown[], TData>(
  actionType: ActionType,
  handler: (
    owner: WorkspaceOwner,
    ...args: TArgs
  ) => Promise<ServerActionResult<TData>>,
): (...args: TArgs) => Promise<ServerActionResult<TData>> {
  return async (...args: TArgs): Promise<ServerActionResult<TData>> => {
    const owner = await requireWorkspaceAccess();
    const rule =
      actionType === "ai" && owner.isDemo
        ? DEMO_AI_RATE_LIMIT
        : ACTION_RATE_LIMITS[actionType];
    const { allowed, unavailable } = await consumeRateLimit(
      rule,
      owner.ownerId,
    );

    if (!allowed) {
      return {
        success: false,
        message: unavailable
          ? SERVICE_UNAVAILABLE_MESSAGE
          : RATE_LIMIT_EXCEEDED_MESSAGE,
      };
    }

    if (actionType === "ai") {
      const globalCheck = await consumeRateLimit(AI_GLOBAL_DAILY_RULE, "global");
      if (!globalCheck.allowed) {
        return {
          success: false,
          message: globalCheck.unavailable
            ? SERVICE_UNAVAILABLE_MESSAGE
            : RATE_LIMIT_EXCEEDED_MESSAGE,
        };
      }
    }

    return handler(owner, ...args);
  };
}
