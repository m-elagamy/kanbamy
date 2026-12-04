import "server-only";

import {
  requireWorkspaceAccess,
  type WorkspaceOwner,
} from "@/lib/auth/workspace-access";
import type { ServerActionResult } from "@/lib/types";
import { consumeRateLimit, type RateLimitRule } from "./rate-limit";

export type ActionGuardPreset = "read" | "write" | "ai";

const PRESET_RULES: Record<ActionGuardPreset, RateLimitRule> = {
  read: { prefix: "kanbamy:rl:read", limit: 60, window: "1 m", blockOnError: false },
  write: { prefix: "kanbamy:rl:write", limit: 60, window: "1 m", blockOnError: false },
  ai: { prefix: "kanbamy:rl:ai", limit: 10, window: "1 m", blockOnError: true },
};

const RATE_LIMIT_EXCEEDED_MESSAGE =
  "Too many requests. Please wait a moment and try again.";
const SERVICE_UNAVAILABLE_MESSAGE =
  "AI is temporarily unavailable. Please try again later.";

export function withActionGuard<TArgs extends unknown[], TData>(
  preset: ActionGuardPreset,
  handler: (
    owner: WorkspaceOwner,
    ...args: TArgs
  ) => Promise<ServerActionResult<TData>>,
): (...args: TArgs) => Promise<ServerActionResult<TData>> {
  return async (...args: TArgs): Promise<ServerActionResult<TData>> => {
    const owner = await requireWorkspaceAccess();
    const { allowed, unavailable } = await consumeRateLimit(
      PRESET_RULES[preset],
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

    return handler(owner, ...args);
  };
}
