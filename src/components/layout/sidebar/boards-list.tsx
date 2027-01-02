"use client";

import { useEffect } from "react";
import Link from "next/link";
import { buildBoardUrl } from "@/lib/workspace/url";
import { usePathname } from "next/navigation";
import { ChevronRight, Inbox } from "lucide-react";
import { SidebarMenu, SidebarMenuSubButton } from "@/components/ui/sidebar";
import type { SimplifiedBoard } from "@/features/board/types";
import BoardItem from "./board-item";

type BoardsListProps = {
  boards: SimplifiedBoard[];
  totalCount: number;
};

const SIDEBAR_VISIBLE_BOARDS = 6;

export function BoardsList({ boards, totalCount }: BoardsListProps) {
  const pathname = usePathname();

  useEffect(() => {
    const count = Math.min(boards.length, SIDEBAR_VISIBLE_BOARDS);
    document.cookie = `sidebar_boards_count=${count}; path=/; max-age=2592000; SameSite=Lax`;
    document.documentElement.dataset.sidebarBoardsCount = String(count);
  }, [boards.length]);

  const isActiveBoard = (boardId: string) => {
    return decodeURIComponent(pathname) === `/dashboard/${boardId}`;
  };

  const visibleBoardIds = new Set(
    boards.slice(0, SIDEBAR_VISIBLE_BOARDS).map((board) => board.id),
  );
  const activeBoard = boards.find((board) => isActiveBoard(board.id));

  if (activeBoard && !visibleBoardIds.has(activeBoard.id)) {
    const lastVisibleBoard = boards[SIDEBAR_VISIBLE_BOARDS - 1];
    if (lastVisibleBoard) visibleBoardIds.delete(lastVisibleBoard.id);
    visibleBoardIds.add(activeBoard.id);
  }

  if (boards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-3 py-8 text-center group-data-[collapsible=icon]:hidden">
        <Inbox
          className="text-muted-foreground/60 mb-2 size-5"
          aria-hidden="true"
        />
        <p className="text-sidebar-foreground/80 text-xs font-medium">
          No boards yet
        </p>
      </div>
    );
  }

  const visibleBoards = boards.filter((board) => visibleBoardIds.has(board.id));
  return (
    <>
      <SidebarMenu>
        {visibleBoards.map((board) => {
          const isActive = isActiveBoard(board.id);
          const href = buildBoardUrl("/dashboard", board.id);

          return (
            <BoardItem
              key={board.id}
              board={board}
              isActive={isActive}
              href={href}
            />
          );
        })}
      </SidebarMenu>

      {totalCount > visibleBoards.length && (
        <SidebarMenuSubButton
          asChild
          className="text-muted-foreground group/link hover:text-primary mt-2 w-fit cursor-pointer gap-[2px] hover:underline hover:underline-offset-2"
          size="sm"
        >
          <Link
            href="/dashboard/boards"
            className="flex items-center gap-1"
          >
            View all
            <ChevronRight className="group-hover/link:text-foreground !size-[14px] transition-all group-hover/link:translate-x-[2px]" />
          </Link>
        </SidebarMenuSubButton>
      )}
    </>
  );
}
