import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import BoardLayout from "@/features/board/components";
import {
  type BoardSearchParams,
} from "@/features/board";
import { loadBoardWorkspace } from "@/features/board/services/board-workspace";
import { getBoardByIdForUser } from "@/features/board/dal/board";
import {
  requireWorkspaceAccess,
  resolveWorkspaceOwner,
} from "@/lib/auth/workspace-access";

/* eslint-disable @clerk/next/require-auth-protection -- Board data is loaded through requireWorkspaceAccess(), which validates the authenticated user or demo session. */

type Params = Promise<{ boardId: string }>;
type SearchParams = Promise<BoardSearchParams>;

function safeDecodeBoardId(rawBoardId: string): string | null {
  try {
    return decodeURIComponent(rawBoardId);
  } catch {
    return null;
  }
}

export default async function BoardPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [routeParams, queryParams, owner] = await Promise.all([
    params,
    searchParams,
    requireWorkspaceAccess(),
    connection(),
  ]);
  const boardId = safeDecodeBoardId(routeParams.boardId);
  if (!boardId) notFound();

  const workspaceData = await loadBoardWorkspace({
    ownerId: owner.ownerId,
    boardId,
    searchParams: queryParams,
  });

  if (!workspaceData) notFound();

  return (
    <BoardLayout
      key={workspaceData.initialBoard.id}
      initialBoard={workspaceData.initialBoard}
      linkedTask={workspaceData.linkedTask}
      focusedTaskId={workspaceData.focusedTaskId}
      animateEntry={workspaceData.animateEntry}
      clearEntryQuery={workspaceData.animateEntry}
    />
  );
}

const DEFAULT_BOARD_DESCRIPTION =
  "Manage and organize tasks on your Kanbamy board.";

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const [{ boardId: rawBoardId }, owner] = await Promise.all([
    params,
    resolveWorkspaceOwner(),
  ]);
  const boardId = safeDecodeBoardId(rawBoardId);
  if (!owner || !boardId) {
    return { title: "Board", description: DEFAULT_BOARD_DESCRIPTION };
  }

  const board = await getBoardByIdForUser(owner.ownerId, boardId);

  return {
    title: board?.title ?? "Board",
    description: board?.description?.trim() || DEFAULT_BOARD_DESCRIPTION,
  };
}
