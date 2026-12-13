import "server-only";

import { cache } from "react";
import { cacheTag } from "next/cache";
import { User } from "@prisma/client";
import db from "@/lib/db";
import { userOnboardingTag } from "@/lib/cache/tags";

export type PrepareUserData = Pick<User, "id" | "name" | "email"> & {
  createdAt?: Date;
};

export async function prepareUserRecord(data: PrepareUserData) {
  return db.user.upsert({
    where: { id: data.id },
    create: data,
    update: data,
  });
}

export async function ensureUserRecord(data: PrepareUserData) {
  const existing = await db.user.findUnique({
    where: { id: data.id },
    select: { id: true, createdAt: true },
  });
  if (!existing) {
    return prepareUserRecord(data);
  }
  if (!existing.createdAt && data.createdAt) {
    return db.user.update({
      where: { id: data.id },
      data: { createdAt: data.createdAt },
    });
  }
  return existing;
}

export async function deleteUserRecord(userId: string) {
  return db.user.deleteMany({
    where: { id: userId },
  });
}

async function fetchUserOnboardingState(userId: string) {
  "use cache";
  cacheTag(userOnboardingTag(userId));

  const [user, boardsCount] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { hasCreatedBoardOnce: true },
    }),
    db.board.count({ where: { userId } }),
  ]);

  return {
    boardsCount,
    hasCreatedBoardOnce: user?.hasCreatedBoardOnce ?? false,
  };
}

export const getOnboardingStateForUser = cache(async (userId: string) =>
  fetchUserOnboardingState(userId),
);
