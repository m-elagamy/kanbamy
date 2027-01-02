import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft, Plus } from "lucide-react";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getDashboardStatsForUser } from "@/features/board/dal/board";
import ErrorBoundary from "@/components/shared/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { BoardSearch } from "@/features/search/components/board-search";
import BoardModal from "./board-modal";
import BoardsSearch from "./boards-search";

interface BoardsPageShellProps {
  children?: ReactNode;
  backHref?: Route;
  backLabel?: string;
}

async function BoardsCountBadge() {
  const userId = await getAuthenticatedUserId();
  const { totalBoards } = await getDashboardStatsForUser(userId);

  return (
    <span className="border-border/60 bg-muted/50 text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded-full border px-1.5 text-[11px] font-medium tabular-nums">
      {totalBoards}
    </span>
  );
}

export default function BoardsPageShell({
  children,
  backHref = "/dashboard",
  backLabel = "Back to dashboard",
}: BoardsPageShellProps) {
  return (
    <main className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-x-hidden overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 md:overflow-clip md:px-10 md:py-8">
      <div className="mb-5 shrink-0 sm:mb-6">
        <Link
          href={backHref}
          className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          {backLabel}
        </Link>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:flex sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <p className="text-muted-foreground col-span-2 text-xs font-semibold tracking-[0.25em] uppercase sm:hidden">
            Your workspace
          </p>
          <div className="contents sm:block">
            <p className="text-muted-foreground hidden text-xs font-semibold tracking-[0.25em] uppercase sm:block">
              Your workspace
            </p>
            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className="text-gradient text-[clamp(1.5rem,2.5vw,1.875rem)] font-semibold">
                All boards
              </h1>
              <ErrorBoundary fallback={null}>
                <Suspense
                  fallback={<Skeleton className="h-5 w-6 rounded-full" />}
                >
                  <BoardsCountBadge />
                </Suspense>
              </ErrorBoundary>
            </div>
            <p className="text-muted-foreground col-span-2 mt-0.5 text-sm sm:mt-1">
              Choose a board to view and manage its tasks.
            </p>
          </div>
          <div className="col-start-2 row-start-2 shrink-0 sm:col-auto sm:row-auto">
            <BoardModal
              mode="create"
              trigger={
                <button
                  type="button"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  New board
                </button>
              }
            />
          </div>
        </div>
      </div>

      <div className="bg-background/95 sticky -top-4 z-20 -mx-4 mb-3 shrink-0 px-4 pb-2 pt-2 backdrop-blur sm:-top-6 sm:-mx-6 sm:mb-4 sm:px-6 md:static md:mx-0 md:mb-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Suspense
          fallback={
            <div className="border-border/80 bg-card/60 flex h-10 w-full items-center rounded-lg border px-3.5 shadow-xs md:mb-6">
              <Skeleton className="size-4 rounded-sm" />
              <Skeleton className="ml-3 h-3.5 w-36" />
            </div>
          }
        >
          <BoardsSearch />
        </Suspense>
      </div>

      <div className="flex shrink-0 flex-col md:min-h-0 md:flex-1">
        {children}
      </div>
      <BoardSearch scope="workspace" enableShortcut shortcutOnly />
    </main>
  );
}
