import "server-only";

import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ensureDemoBoard,
  getDemoBoardSummary,
} from "@/features/demo/dal/demo-board";
import { resolveDemoSession } from "@/features/demo/lib/demo-session";
import { isDevAuthBypass } from "@/lib/auth";

export const getDemoWorkspaceContext = cache(async () => {
  const { userId } = await auth();

  if (userId || isDevAuthBypass()) {
    redirect("/dashboard");
  }

  const demoSession = await resolveDemoSession();

  if (!demoSession) {
    redirect("/demo/enter");
  }

  const [cookieStore, existingBoard] = await Promise.all([
    cookies(),
    getDemoBoardSummary(demoSession.ownerId),
  ]);

  let demoBoard = existingBoard;
  if (!demoBoard) {
    const created = await ensureDemoBoard(demoSession.ownerId);
    demoBoard = {
      id: created.id,
      createdAt: created.createdAt,
      title: created.title,
      description: created.description,
      tags: created.tags,
    };
  }

  return {
    demoSession,
    demoBoard,
    defaultOpen: cookieStore.get("sidebar_state")?.value === "true",
  };
});
