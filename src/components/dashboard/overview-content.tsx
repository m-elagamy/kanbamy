import {
  getDashboardStatsForUser,
  getUserBoardsWithStatsForUser,
} from "@/features/board/dal/board";
import { getNeedsAttentionTasksForUser } from "@/features/task/dal/workspace-task-queries";
import NeedsAttentionSection from "@/features/task/components/needs-attention-section";
import OverviewBoardsGrid, {
  type OverviewBoardsData,
} from "@/features/board/components/overview-boards-grid";

export interface OverviewContentProps {
  getOwnerId: () => Promise<string>;
  getDemoBoardId?: () => Promise<string>;
  basePath?: string;
  canNavigateTasks?: boolean;
}

export default function OverviewContent({
  getOwnerId,
  getDemoBoardId,
  basePath = "/dashboard",
  canNavigateTasks = true,
}: OverviewContentProps) {
  const ownerIdPromise = getOwnerId();

  const tasksPromise = ownerIdPromise.then((ownerId) =>
    getNeedsAttentionTasksForUser(ownerId),
  );

  const boardsDataPromise: Promise<OverviewBoardsData> = Promise.all([
    ownerIdPromise,
    getDemoBoardId ? getDemoBoardId() : Promise.resolve(undefined),
  ]).then(async ([ownerId, demoBoardId]) => {
    if (demoBoardId) {
      const allBoards = await getUserBoardsWithStatsForUser(ownerId);
      const boards = allBoards.filter((board) => board.id === demoBoardId);
      return { boards, totalBoards: boards.length };
    }

    const [boards, stats] = await Promise.all([
      getUserBoardsWithStatsForUser(ownerId),
      getDashboardStatsForUser(ownerId),
    ]);

    return { boards, totalBoards: stats.totalBoards };
  });

  return (
    <>
      <NeedsAttentionSection
        tasksPromise={tasksPromise}
        basePath={basePath}
        canNavigateTasks={canNavigateTasks}
      />

      <OverviewBoardsGrid
        boardsDataPromise={boardsDataPromise}
        basePath={basePath}
      />
    </>
  );
}
