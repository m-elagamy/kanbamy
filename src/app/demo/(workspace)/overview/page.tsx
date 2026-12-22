import type { Metadata } from "next";
import type { BoardWithStats } from "@/features/board/types";
import { getUserBoardsWithStatsForUser } from "@/features/board/dal/board";
import {
  OverviewContent,
  OverviewPageShell,
} from "@/components/dashboard";
import { getDemoWorkspaceContext } from "@/features/demo/lib/demo-workspace";

export const metadata: Metadata = {
  title: "Demo Overview",
  description: "Explore a real Kanbamy workspace with a temporary Demo session.",
};

async function getDemoOwnerId() {
  const { demoSession } = await getDemoWorkspaceContext();
  return demoSession.ownerId;
}

async function getDemoBoardId() {
  const { demoBoard } = await getDemoWorkspaceContext();
  return demoBoard.id;
}

async function getDemoInitialBoards(): Promise<BoardWithStats[]> {
  const { demoSession, demoBoard } = await getDemoWorkspaceContext();
  const { boards } = await getUserBoardsWithStatsForUser(demoSession.ownerId);
  return boards.filter((board) => board.id === demoBoard.id);
}

export default function DemoOverviewPage() {
  return (
    <OverviewPageShell
      basePath="/demo"
      canCreateBoard={false}
      workspaceTabs="boards"
      getInitialBoards={getDemoInitialBoards}
    >
      <OverviewContent
        getOwnerId={getDemoOwnerId}
        getDemoBoardId={getDemoBoardId}
        basePath="/demo"
        canNavigateTasks
      />
    </OverviewPageShell>
  );
}
