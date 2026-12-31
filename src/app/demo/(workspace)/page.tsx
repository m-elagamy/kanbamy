import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BoardLayout from "@/features/board/components";
import BoardLoading from "@/features/board/components/board-loading";
import { getDemoWorkspaceContext } from "@/features/demo/lib/demo-workspace";
import {
  type BoardSearchParams,
} from "@/features/board";
import { loadBoardWorkspace } from "@/features/board/services/board-workspace";

type SearchParams = Promise<BoardSearchParams>;

async function DemoBoardContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [{ demoSession, demoBoard }, queryParams] = await Promise.all([
    getDemoWorkspaceContext(),
    searchParams,
  ]);

  const workspaceData = await loadBoardWorkspace({
    ownerId: demoSession.ownerId,
    boardId: demoBoard.id,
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

export default function DemoPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<BoardLoading />}>
      <DemoBoardContent searchParams={searchParams} />
    </Suspense>
  );
}

export const metadata: Metadata = {
  title: "Demo Board",
  description:
    "Explore a live interactive Kanbamy board with a temporary demo session.",
};
