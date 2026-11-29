import { notFound } from "next/navigation";
import BoardLayout from "@/features/board/components";
import { getDemoWorkspaceContext } from "@/features/demo/lib/demo-workspace";
import {
  type BoardSearchParams,
} from "@/features/board";
import { loadBoardWorkspace } from "@/features/board/services/board-workspace";

type SearchParams = Promise<BoardSearchParams>;

export default async function DemoPage({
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
