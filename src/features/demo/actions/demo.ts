"use server";

/* eslint-disable @clerk/next/require-auth-protection -- This public entry action checks Clerk auth and intentionally permits signed-out visitors to start a Demo session. */

import { auth } from "@clerk/nextjs/server";
import {
  createDemoSession,
  resolveDemoSession,
  setDemoHintCookie,
} from "@/features/demo/lib/demo-session";
import { ensureDemoBoard } from "@/features/demo/dal/demo-board";
import { isDevAuthBypass } from "@/lib/auth";
import { checkDemoCreateRateLimit } from "@/lib/server/rate-limit";

export type StartDemoResult =
  | {
      ok: true;
      destination: "/dashboard" | "/demo?new=1";
    }
  | {
      ok: false;
      reason: "rate_limited";
      message: string;
    };

export async function startDemoAction(): Promise<StartDemoResult> {
  const { userId } = await auth();

  if (userId || isDevAuthBypass()) {
    return { ok: true, destination: "/dashboard" };
  }

  let session = await resolveDemoSession();
  if (!session) {
    const allowed = await checkDemoCreateRateLimit();
    if (!allowed) {
      return {
        ok: false,
        reason: "rate_limited",
        message: "Try again later, or create a free account.",
      };
    }

    session = await createDemoSession();
  } else {
    await setDemoHintCookie(session.expiresAt);
  }

  await ensureDemoBoard(session.ownerId);

  return { ok: true, destination: "/demo?new=1" };
}
