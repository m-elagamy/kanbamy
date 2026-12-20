"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { Skeleton } from "@/components/ui/skeleton";
import useBoardStore from "@/features/board/stores/board.store";

export function DemoBreadcrumbFallback() {
  return (
    <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm">
      <Link
        href="/demo/overview"
        aria-label="Workspace"
        className="hover:text-primary flex shrink-0 items-center gap-1 py-1.5 whitespace-nowrap transition-colors"
      >
        <Home size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Workspace</span>
      </Link>
    </div>
  );
}

export default function DemoBreadcrumb({
  boardId,
  boardTitle,
}: {
  boardId?: string;
  boardTitle?: string;
}) {
  const pathname = usePathname();
  const { boards, activeBoardId } = useBoardStore(
    useShallow((state) => ({
      boards: state.boards,
      activeBoardId: state.activeBoardId,
    })),
  );
  const isOverview = pathname === "/demo/overview";
  const isTasks = pathname === "/demo/tasks";

  const activeBoard = activeBoardId ? boards[activeBoardId] : null;
  const resolvedBoardTitle =
    (boardId && activeBoard?.id === boardId && activeBoard.title) ||
    (boardId && boards[boardId]?.title) ||
    boardTitle;

  return (
    <div className="text-muted-foreground flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-sm">
      <Link
        href="/demo/overview"
        aria-label="Workspace"
        className="hover:text-primary flex shrink-0 items-center gap-1 py-1.5 whitespace-nowrap transition-colors"
      >
        <Home size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Workspace</span>
      </Link>
      <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
      {isOverview || isTasks ? (
        <span
          className="text-foreground min-w-0 truncate whitespace-nowrap font-medium sm:max-w-64"
          dir="auto"
        >
          {isOverview ? "Overview" : "Tasks"}
        </span>
      ) : resolvedBoardTitle ? (
        <span
          className="text-foreground min-w-0 truncate whitespace-nowrap font-medium sm:max-w-64"
          dir="auto"
        >
          {resolvedBoardTitle}
        </span>
      ) : (
        <Skeleton className="h-4 w-24" />
      )}
    </div>
  );
}
