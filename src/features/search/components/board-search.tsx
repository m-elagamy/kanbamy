"use client";

import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import type { BoardWithStats } from "@/features/board/types";
import { useBoardSearch } from "../hooks/use-board-search";

const BoardSearchDialog = dynamic(
  () =>
    import("./board-search-dialog").then((mod) => mod.BoardSearchDialog),
  { ssr: false },
);

const TaskModal = dynamic(
  () => import("@/features/task/components/task-modal"),
  { ssr: false },
);

const TaskDetailSheet = dynamic(
  () => import("@/features/task/components/task-details-sheet"),
  { ssr: false },
);

export function BoardSearch({
  scope = "board",
  boardId: providedBoardId,
  compact = false,
  mobileCompact = false,
  workspaceTabs = "all",
  enableShortcut = false,
  initialBoards,
  initialBoardsTotalCount,
  basePath = "/dashboard",
}: {
  scope?: "board" | "workspace";
  boardId?: string | null;
  compact?: boolean;
  mobileCompact?: boolean;
  workspaceTabs?: "all" | "boards";
  enableShortcut?: boolean;
  initialBoards?: BoardWithStats[];
  initialBoardsTotalCount?: number;
  basePath?: string;
}) {
  const {
    open,
    setOpen,
    boardId,
    triggerRef,
    dialogProps,
    selectedTask,
    setSelectedTask,
    isDetailOpen,
    setIsDetailOpen,
    hasDetailMounted,
    setHasDetailMounted,
    isEditOpen,
    setIsEditOpen,
  } = useBoardSearch({
    scope,
    providedBoardId,
    workspaceTabs,
    enableShortcut,
    initialBoards,
    initialBoardsTotalCount,
    basePath,
  });

  const trigger = compact ? (
    <SidebarMenuButton
      ref={triggerRef}
      className="text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground !size-6 justify-center !gap-0 !p-0 group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-2"
      tooltip="Search boards"
      aria-label="Search boards"
      onClick={() => setOpen(true)}
    >
      <Search size={14} aria-hidden="true" />
    </SidebarMenuButton>
  ) : (
    <Button
      ref={triggerRef}
      variant="outline"
      className={`text-muted-foreground min-w-0 justify-start gap-2 rounded-lg pr-2 pl-3 text-sm font-normal ${scope === "workspace" ? "w-full h-10 border-border/80 bg-card/60 hover:bg-card hover:border-primary/40 hover:text-foreground" : "h-9 sm:w-50 md:w-62.5"} ${mobileCompact ? "max-[639px]:size-9 max-[639px]:justify-center max-[639px]:gap-0 max-[639px]:p-0" : ""}`}
      aria-label={mobileCompact ? "Search tasks" : undefined}
      onClick={() => setOpen(true)}
    >
      <Search size={14} aria-hidden="true" />
      <span
        className={`min-w-0 flex-1 truncate text-left ${mobileCompact ? "max-[639px]:hidden" : ""}`}
      >
        {scope === "workspace" ? "Search workspace..." : "Search tasks..."}
      </span>
      <kbd className="bg-muted pointer-events-none hidden rounded border px-1.5 py-0.5 font-mono text-[0.625rem] select-none md:inline-flex">
        Ctrl/Cmd K
      </kbd>
    </Button>
  );

  return (
    <>
      {trigger}

      {open && <BoardSearchDialog {...dialogProps} />}

      {scope === "board" && selectedTask && (
        <>
          {hasDetailMounted && (
            <TaskDetailSheet
              task={selectedTask}
              columnId={selectedTask.columnId}
              open={isDetailOpen}
              onOpenChange={(isOpen) => {
                setIsDetailOpen(isOpen);
                if (!isOpen) {
                  setTimeout(() => {
                    setHasDetailMounted(false);
                    if (!isEditOpen) setSelectedTask(null);
                  }, 350);
                }
              }}
              onEdit={() => {
                setIsDetailOpen(false);
                setIsEditOpen(true);
                setTimeout(() => {
                  setHasDetailMounted(false);
                }, 350);
              }}
            />
          )}
          {isEditOpen && (
            <TaskModal
              mode="edit"
              task={selectedTask}
              columnId={selectedTask.columnId}
              boardId={boardId ?? undefined}
              open={isEditOpen}
              onOpenChange={(isOpen) => {
                setIsEditOpen(isOpen);
                if (!isOpen) setSelectedTask(null);
              }}
            />
          )}
        </>
      )}
    </>
  );
}
