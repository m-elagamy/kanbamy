"use client";

import { usePathname } from "next/navigation";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import BoardsSkeleton from "@/components/layout/sidebar/boards-skeleton";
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
              isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
            aria-hidden={!isOpen}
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

export function DemoSidebarFallback() {
  return (
    <>
      <SidebarContent>
        <DemoGatedNavigationFallback />
        <SidebarGroup>
          <SidebarGroupLabel className="flex-row justify-between pr-0 uppercase">
            <Skeleton className="h-3 w-14" />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <BoardsSkeleton skeletonsLength={1} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <DemoIdentity />
      </SidebarFooter>
    </>
  );
}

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
