import { cache, Suspense } from "react";
import Link from "next/link";
import { ChevronRight, SquareKanban } from "lucide-react";
import type { BoardWithStats } from "@/features/board/types";
import {
  getDashboardStatsForUser,
  getUserBoardsWithStatsForUser,
} from "@/features/board/dal/board";
import ErrorBoundary from "@/components/shared/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import BoardCard, { getBoardBadge } from "@/features/board/components/board-card";
import OverviewEmptyState from "./overview-empty-state";
import { OverviewBoardsCardsSkeleton } from "@/components/dashboard/overview-content-skeleton";

interface OverviewBoardsData {
  boards: BoardWithStats[];
  totalBoards: number;
  renderedAt: number;
}

const loadOverviewBoardsData = cache(
  async (
    getOwnerId: () => Promise<string>,
    getDemoBoardId?: () => Promise<string>,
  ): Promise<OverviewBoardsData> => {
    const [ownerId, demoBoardId] = await Promise.all([
      getOwnerId(),
      getDemoBoardId ? getDemoBoardId() : Promise.resolve(undefined),
    ]);

    if (demoBoardId) {
      const { boards: allBoards, renderedAt } =
        await getUserBoardsWithStatsForUser(ownerId);
      const boards = allBoards.filter((board) => board.id === demoBoardId);
      return { boards, totalBoards: boards.length, renderedAt };
    }

    const [{ boards, renderedAt }, stats] = await Promise.all([
      getUserBoardsWithStatsForUser(ownerId),
      getDashboardStatsForUser(ownerId),
    ]);

    return { boards, totalBoards: stats.totalBoards, renderedAt };
  },
);

interface OverviewBoardsGridProps {
  getOwnerId: () => Promise<string>;
  getDemoBoardId?: () => Promise<string>;
  basePath?: string;
}

async function OverviewBoardsCountBadge({
  getOwnerId,
  getDemoBoardId,
}: {
  getOwnerId: () => Promise<string>;
  getDemoBoardId?: () => Promise<string>;
}) {
  const { totalBoards } = await loadOverviewBoardsData(getOwnerId, getDemoBoardId);

  return (
    <span className="border-border/60 bg-muted/50 text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded-full border px-1.5 text-[11px] font-medium">
      {totalBoards}
    </span>
  );
}

async function OverviewBoardsViewAllLink({
  getOwnerId,
  getDemoBoardId,
  basePath,
}: {
  getOwnerId: () => Promise<string>;
  getDemoBoardId?: () => Promise<string>;
  basePath: string;
}) {
  const { boards, totalBoards } = await loadOverviewBoardsData(
    getOwnerId,
    getDemoBoardId,
  );

  if (totalBoards <= boards.length) return null;

  return (
    <Link
      href={`${basePath}/boards`}
      className="text-foreground/70 hover:text-primary group flex shrink-0 items-center gap-1 text-sm whitespace-nowrap transition-colors"
    >
      View all
      <ChevronRight
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

async function OverviewBoardsCards({
  getOwnerId,
  getDemoBoardId,
  basePath = "/dashboard",
}: {
  getOwnerId: () => Promise<string>;
  getDemoBoardId?: () => Promise<string>;
  basePath?: string;
}) {
  const { boards, renderedAt } = await loadOverviewBoardsData(
    getOwnerId,
    getDemoBoardId,
  );

  if (boards.length === 0) {
    return <OverviewEmptyState />;
  }

  return (
    <div className="grid max-w-5xl grid-cols-1 gap-4 pt-0.5 sm:grid-cols-2 xl:grid-cols-3">
      {boards.map((board) => (
        <BoardCard
          key={board.id}
          board={board}
          badge={getBoardBadge(board, renderedAt)}
          basePath={basePath}
          now={renderedAt}
        />
      ))}
    </div>
  );
}

export default function OverviewBoardsGrid({
  getOwnerId,
  getDemoBoardId,
  basePath = "/dashboard",
}: OverviewBoardsGridProps) {
  return (
    <section aria-labelledby="boards-heading" className="shrink-0 space-y-4">
      <div className="space-y-0.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <h2
              id="boards-heading"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <SquareKanban
                className="text-foreground/60 size-4 shrink-0"
                aria-hidden="true"
              />
              Your boards
            </h2>
            <ErrorBoundary fallback={null}>
              <Suspense fallback={<Skeleton className="h-5 w-6 rounded-full" />}>
                <OverviewBoardsCountBadge
                  getOwnerId={getOwnerId}
                  getDemoBoardId={getDemoBoardId}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
          {basePath !== "/demo" && (
            <ErrorBoundary fallback={null}>
              <Suspense fallback={<Skeleton className="h-4 w-16 shrink-0" />}>
                <OverviewBoardsViewAllLink
                  getOwnerId={getOwnerId}
                  getDemoBoardId={getDemoBoardId}
                  basePath={basePath}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>
        <p className="text-muted-foreground text-sm">
          Choose a board to view and manage its tasks.
        </p>
      </div>

      <ErrorBoundary
        title="Unable to load boards"
        description="We couldn't load your boards right now. Please try again."
      >
        <Suspense fallback={<OverviewBoardsCardsSkeleton />}>
          <OverviewBoardsCards
            getOwnerId={getOwnerId}
            getDemoBoardId={getDemoBoardId}
            basePath={basePath}
          />
        </Suspense>
      </ErrorBoundary>
    </section>
  );
}

