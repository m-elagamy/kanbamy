"use client";

import { useEffect, type ReactNode } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { usePathname } from "next/navigation";
import { SidebarErrorCard } from "@/components/shared/error-boundary";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
} from "@/components/ui/sidebar";
import BoardsSkeleton from "@/components/layout/sidebar/boards-skeleton";
import SidebarLabel, {
  BoardSearchFallback,
} from "@/components/layout/sidebar/sidebar-label";
import { Plus } from "lucide-react";
import type { BoardWithStats, SimplifiedBoard } from "@/features/board/types";
import { useBoardsFolder } from "@/features/board/hooks/use-boards-folder";
import DemoBoardItem from "./demo-board-item";
import DemoGatedNavigation, {
  DemoGatedNavigationFallback,
} from "./demo-gated-navigation";
import DemoIdentity from "./demo-identity";
import DemoBoardsLabel from "./demo-boards-label";
import DemoSidebarFrame from "./demo-sidebar-frame";
import { DemoEntrySidebarContent } from "./demo-entry-sidebar";

export function DemoSidebarContent({
  board,
  defaultBoardsOpen = true,
}: {
  board: SimplifiedBoard;
  defaultBoardsOpen?: boolean;
}) {
  const { isOpen, toggle } = useBoardsFolder(defaultBoardsOpen);
  const boardWithStats: BoardWithStats = {
    ...board,
    _count: { columns: 0, openTasks: 0 },
  };

  return (
    <>
      <SidebarContent>
        <DemoGatedNavigation />
        <SidebarGroup>
          <DemoBoardsLabel
            board={boardWithStats}
            isOpen={isOpen}
            onToggle={toggle}
          />
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
              isOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }`}
            aria-hidden={!isOpen}
            inert={!isOpen}
          >
            <div className="overflow-hidden">
              <SidebarGroupContent>
                <SidebarMenu>
                  <DemoBoardItem board={board} />
                </SidebarMenu>
              </SidebarGroupContent>
            </div>
          </div>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <DemoIdentity />
      </SidebarFooter>
    </>
  );
}

export function DemoSidebarFallback({
  boardsCount,
  boardsSlot,
}: {
  boardsCount?: number | null;
  boardsSlot?: ReactNode;
} = {}) {
  return (
    <>
      <SidebarContent>
        <DemoGatedNavigationFallback />
        <SidebarGroup>
          <SidebarLabel
            boardsCount={boardsCount}
            actions={
              <>
                <BoardSearchFallback />
                <span
                  aria-hidden="true"
                  className="text-sidebar-foreground/50 inline-flex !size-6 items-center justify-center rounded-md"
                >
                  <Plus className="size-4" />
                </span>
              </>
            }
          />
          <SidebarGroupContent>
            {boardsSlot ?? <BoardsSkeleton skeletonsLength={1} />}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <DemoIdentity />
      </SidebarFooter>
    </>
  );
}

function DemoSidebarErrorFallback(
  _props: unknown,
  { error, retry }: ErrorInfo,
) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <DemoSidebarFallback
      boardsCount={null}
      boardsSlot={
        <SidebarErrorCard
          title="Boards unavailable"
          description="Could not load demo workspace."
          onRetry={() => retry()}
        />
      }
    />
  );
}

export const DemoSidebarErrorBoundary = catchError(DemoSidebarErrorFallback);

export function DemoSidebarBody({
  board,
  defaultBoardsOpen = true,
}: {
  board?: SimplifiedBoard | null;
  defaultBoardsOpen?: boolean;
}) {
  const pathname = usePathname();
  const isEnter = pathname === "/demo/enter";

  if (isEnter || !board) {
    return <DemoEntrySidebarContent />;
  }

  return (
    <DemoSidebarContent
      board={board}
      defaultBoardsOpen={defaultBoardsOpen}
    />
  );
}

export default function DemoSidebar({
  board,
  defaultBoardsOpen = true,
}: {
  board?: SimplifiedBoard | null;
  defaultBoardsOpen?: boolean;
}) {
  return (
    <DemoSidebarFrame>
      <DemoSidebarBody board={board} defaultBoardsOpen={defaultBoardsOpen} />
    </DemoSidebarFrame>
  );
}
