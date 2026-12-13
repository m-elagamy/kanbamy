import "server-only";

import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getBoardByIdForUser } from "@/features/board/dal/board";
import { getDemoBoardSummary } from "@/features/demo/dal/demo-board";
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

  const [cookieStore, demoBoard] = await Promise.all([
    cookies(),
    getDemoBoardSummary(demoSession.ownerId),
  ]);

  if (!demoBoard) {
    throw new Error("Demo board is missing. Please start a new Demo session.");
  }

  return {
    demoSession,
    demoBoard,
    defaultOpen: cookieStore.get("sidebar_state")?.value === "true",
  };
});

export const getDemoBoardWorkspace = cache(async () => {
  const context = await getDemoWorkspaceContext();
  const board = await getBoardByIdForUser(
    context.demoSession.ownerId,
    context.demoBoard.id,
  );

  if (!board) {
    notFound();
  }

  return { ...context, board };
});
