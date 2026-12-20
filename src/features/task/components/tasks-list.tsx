"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AlignLeft, ChevronRight, Clock3 } from "lucide-react";
import type { WorkspaceTask } from "@/lib/types";
import type { SimplifiedColumn } from "@/features/column/types";
import { TERMINAL_COLUMN_STATUSES } from "@/lib/constants";
import { getBoardIdentity } from "@/features/board/utils/board-identity";
import { buildBoardUrl, updateUrlSearchParam } from "@/lib/workspace/url";
import columnStatusOptions from "@/features/column/data/column-status-options";
import PrioritySelector from "./priority-selector";
import { getTaskAgeDays } from "@/features/task/utils/task-helpers";
import TagBadge from "@/components/shared/tag-badge";
import TaskModal from "./task-modal";
import { useColumnStore } from "@/features/column/stores/column.store";

const TaskDetailsSheet = dynamic(() => import("./task-details-sheet"), {
  ssr: false,
});

interface TasksListProps {
  items: WorkspaceTask[];
  columnsByBoard: Record<string, Record<string, SimplifiedColumn>>;
  basePath: string;
  emptyState?: ReactNode;
}

export default function TasksList({
  items,
  columnsByBoard,
  basePath,
  emptyState,
}: TasksListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedTaskId = searchParams.get("task");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [lastSelectedTask, setLastSelectedTask] =
    useState<WorkspaceTask | null>(null);

  const matchedTask = selectedTaskId
    ? items.find((item) => item.id === selectedTaskId) ?? null
    : null;

  if (matchedTask && matchedTask !== lastSelectedTask) {
    setLastSelectedTask(matchedTask);
  }

  const selectedTask = selectedTaskId
    ? matchedTask ??
      (lastSelectedTask?.id === selectedTaskId ? lastSelectedTask : null)
    : null;

  const activeDetailTask = selectedTask ?? lastSelectedTask;

  const editingTask = editingTaskId
    ? items.find((item) => item.id === editingTaskId) ?? null
    : null;

  const setSelectedTaskId = (taskId: string | null) => {
    updateUrlSearchParam(pathname, "task", taskId);
  };

  const handleEditTask = (task: WorkspaceTask) => {
    const colsMap = columnsByBoard[task.board.id];
    if (colsMap) {
      useColumnStore
        .getState()
        .setColumns(task.board.id, Object.values(colsMap));
    }
    setEditingTaskId(task.id);
    setSelectedTaskId(null);
  };

  return (
    <>
      {items.length === 0 ? (
        emptyState
      ) : (
        <div className="border-border/80 bg-card/70 divide-border/70 divide-y overflow-hidden rounded-xl border shadow-xs md:min-h-0 md:overflow-x-hidden md:overflow-y-auto">
          {items.map((task) => {
          const isActive = selectedTask?.id === task.id;
          const isStale =
            (task.attentionReason === "stale" ||
              task.attentionReason === "high-priority-stale") &&
            !TERMINAL_COLUMN_STATUSES.includes(task.column.status);
          const taskAgeDays = getTaskAgeDays(task.columnEnteredAt);
          const boardIdentity = getBoardIdentity(task.board.title, task.board.id);
          const statusOption =
            columnStatusOptions[
              task.column.status as keyof typeof columnStatusOptions
            ];
          const StatusIcon = statusOption?.icon;

          return (
            <button
              key={task.id}
              type="button"
              data-task-card="true"
              onClick={() => setSelectedTaskId(task.id)}
              aria-current={isActive ? "true" : undefined}
              className={`hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:ring-ring group flex w-full min-w-0 cursor-pointer flex-col items-start justify-between gap-2.5 px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset sm:flex-row sm:items-center sm:gap-4 sm:px-4.5 sm:py-2.5 ${
                isActive
                  ? "bg-accent/45 shadow-[inset_2px_0_0_0_var(--primary)]"
                  : ""
              }`}
              aria-label={`Open ${task.title} in ${task.board.title}, ${task.column.status}, ${task.priority} priority`}
            >
              <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <PrioritySelector
                    priority={task.priority}
                    showLabel={false}
                    className="shrink-0"
                  />
                  <p
                    className={`group-hover:text-primary min-w-0 truncate text-sm font-medium transition-colors ${
                      isActive ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {task.title}
                  </p>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-primary size-1.5 shrink-0 rounded-full shadow-[0_0_6px_var(--primary)]"
                    />
                  )}
                  {task.description && (
                    <span
                      className="text-muted-foreground/45 group-hover:text-muted-foreground/75 shrink-0 transition-colors"
                      title="Has description"
                      aria-label="Has description"
                    >
                      <AlignLeft size={13} aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="text-muted-foreground flex w-full min-w-0 flex-wrap items-center gap-1.5 pl-5.5 text-xs sm:w-auto sm:shrink-0 sm:pl-0">
                  <span
                    className={`${boardIdentity.className} flex size-3.5 shrink-0 items-center justify-center rounded-[3px] text-[9px] leading-none font-semibold`}
                    aria-hidden="true"
                  >
                    {boardIdentity.initial}
                  </span>
                  <span className="text-muted-foreground group-hover:text-foreground/80 max-w-40 truncate transition-colors">
                    {task.board.title}
                  </span>
                  {task.tags && task.tags.length > 0 && (
                    <span className="inline-flex flex-wrap items-center gap-1 sm:ml-0.5">
                      {task.tags.slice(0, 3).map((tag) => (
                        <TagBadge key={tag} tag={tag} size="sm" />
                      ))}
                      {task.tags.length > 3 && (
                        <span className="text-muted-foreground/70 px-0.5 text-[0.6875rem] font-medium">
                          +{task.tags.length - 3}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex w-full min-w-0 flex-wrap items-center gap-2 pl-5.5 sm:w-auto sm:shrink-0 sm:gap-2.5 sm:pl-0">
                {isStale && (
                  <span
                    className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                    title={
                      taskAgeDays !== null
                        ? `${taskAgeDays} ${taskAgeDays === 1 ? "day" : "days"} in ${task.column.status}`
                        : `Stale in ${task.column.status}`
                    }
                  >
                    <Clock3 className="size-3 shrink-0" aria-hidden="true" />
                    <span>
                      {taskAgeDays !== null ? `Stale · ${taskAgeDays}d` : "Stale"}
                    </span>
                  </span>
                )}

                <span
                  className="border-border/70 bg-muted/35 text-foreground/85 group-hover:border-border group-hover:bg-muted/55 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium transition-colors"
                  title={`Status: ${task.column.status}`}
                >
                  {StatusIcon && (
                    <StatusIcon
                      size={12}
                      color={statusOption.color}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="max-w-28 truncate sm:max-w-36">
                    {task.column.status}
                  </span>
                </span>

                <ChevronRight
                  className="text-muted-foreground/60 group-hover:text-primary hidden size-3.5 shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
          })}
        </div>
      )}

      {activeDetailTask && (
        <TaskDetailsSheet
          task={activeDetailTask}
          open={Boolean(selectedTask)}
          onOpenChange={(open) => {
            if (!open) setSelectedTaskId(null);
          }}
          onEdit={() => handleEditTask(activeDetailTask)}
          board={{
            id: activeDetailTask.board.id,
            title: activeDetailTask.board.title,
            href: buildBoardUrl(basePath, activeDetailTask.board.id),
          }}
          columns={columnsByBoard[activeDetailTask.board.id]}
          onMutate={() => router.refresh()}
        />
      )}

      {editingTask && (
        <TaskModal
          mode="edit"
          task={editingTask}
          boardId={editingTask.board.id}
          columnId={editingTask.columnId}
          open={Boolean(editingTask)}
          onOpenChange={(open) => {
            if (!open) setEditingTaskId(null);
          }}
          onSuccess={() => router.refresh()}
        />
      )}
    </>
  );
}
