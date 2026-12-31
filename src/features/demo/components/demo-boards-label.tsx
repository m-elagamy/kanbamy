"use client";

import { Plus } from "lucide-react";
import SidebarLabel from "@/components/layout/sidebar/sidebar-label";
import { BoardSearch } from "@/features/search/components/board-search";
import type { BoardWithStats } from "@/features/board/types";
import DemoLockedBoardAction from "./demo-locked-board-action";

export default function DemoBoardsLabel({
  board,
  isOpen = true,
  onToggle,
}: {
  board: BoardWithStats;
  isOpen?: boolean;
  onToggle?: () => void;
}) {
  const message = "Create a free account to add more boards.";

  return (
    <SidebarLabel
      boardsCount={1}
      isOpen={isOpen}
      onToggle={onToggle}
      actions={
        <>
          <BoardSearch
            scope="workspace"
            workspaceTabs="boards"
            compact
            enableShortcut={false}
            initialBoards={[board]}
            initialBoardsTotalCount={1}
            basePath="/demo"
          />
          <DemoLockedBoardAction side="right">
            <button
              type="button"
              aria-label={message}
              className="text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-sidebar-ring inline-flex !size-6 cursor-pointer items-center justify-center !gap-0 rounded-md !p-0 transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </DemoLockedBoardAction>
        </>
      }
    />
  );
}
