"use server";

/* eslint-disable @clerk/next/require-auth-protection -- Validates workspace access through requireWorkspaceAccess(). */

import { withActionGuard } from "@/lib/server/action-guard";
import type { ServerActionResult } from "@/lib/types";
import { getUserBoardsPage } from "@/features/board/dal/board";
import type { BoardWithStats } from "@/features/board/types";
import { boardPageSchema } from "@/features/board/schemas/board";

export const getUserBoardsPageAction = withActionGuard(
  "read",
  async (
    owner,
    page: number,
    query = "",
  ): Promise<
    ServerActionResult<{ boards: BoardWithStats[]; totalCount: number }>
  > => {

  const validated = boardPageSchema.safeParse({ page, query });
  if (!validated.success) {
    return {
      success: false,
      message: "Invalid pagination parameters.",
    };
  }

  const result = await getUserBoardsPage(
    owner.ownerId,
    validated.data.page,
    validated.data.query,
  );

  if (!result.success || !result.data) {
    return {
      success: false,
      message: "Failed to fetch boards.",
    };
  }

  return {
    success: true,
    message: "Boards fetched successfully.",
    fields: result.data,
  };
  },
);
