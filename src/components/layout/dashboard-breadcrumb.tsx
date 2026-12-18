"use client";

import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { Skeleton } from "@/components/ui/skeleton";
import useBoardStore from "@/features/board/stores/board.store";

export function DashboardBreadcrumbFallback() {
  return (
    <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm">
      <Link
        href="/dashboard"
        className="hover:text-primary flex shrink-0 items-center gap-1 whitespace-nowrap transition-colors"
      >
        <Home size={14} />
        <span>Dashboard</span>
      </Link>
      <span data-workspace-slot="board">
        <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
        <Skeleton className="h-4 w-24" />
      </span>
      <span data-workspace-slot="tasks">
        <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
        <span className="text-foreground min-w-0 max-w-[45vw] truncate whitespace-nowrap font-medium sm:max-w-64">
          Tasks
        </span>
      </span>
      <span data-workspace-slot="boards">
        <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
        <span className="text-foreground min-w-0 max-w-[45vw] truncate whitespace-nowrap font-medium sm:max-w-64">
          Boards
        </span>
      </span>
    </div>
  );
}

const DashboardBreadcrumb = () => {
  const pathname = usePathname();
  const { boards, activeBoardId } = useBoardStore(
    useShallow((state) => ({
      boards: state.boards,
      activeBoardId: state.activeBoardId,
    })),
  );
  const boardId =
    pathname !== "/dashboard/tasks" && pathname !== "/dashboard/boards"
      ? pathname.match(/^\/dashboard\/(.+)/)?.[1]
      : undefined;

  const getPageLabel = (): string | null => {
    if (pathname === "/dashboard/tasks") return "Tasks";
    if (pathname === "/dashboard/boards") return "Boards";
    if (!boardId) return null;

    const decodedBoardId = decodeURIComponent(boardId);
    const activeBoard = activeBoardId ? boards[activeBoardId] : null;

    return (
      (activeBoard?.id === decodedBoardId && activeBoard.title) ||
      boards[decodedBoardId]?.title ||
      null
    );
  };

  const pageLabel = getPageLabel();

  return (
    <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm">
      <Link
        href="/dashboard"
        aria-label="Dashboard"
        className="hover:text-primary flex shrink-0 items-center gap-1 py-1.5 whitespace-nowrap transition-colors"
      >
        <Home size={14} aria-hidden="true" />
        <span className={pageLabel ? "hidden sm:inline" : undefined}>
          Dashboard
        </span>
      </Link>
      {pageLabel ? (
        <>
          <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
          <span className="text-foreground min-w-0 truncate whitespace-nowrap font-medium sm:max-w-64">
            {pageLabel}
          </span>
        </>
      ) : boardId ? (
        <>
          <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
          <Skeleton className="h-4 w-24" />
        </>
      ) : null}
    </div>
  );
};

export default DashboardBreadcrumb;
