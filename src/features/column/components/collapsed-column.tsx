"use client";

import { useContext, type CSSProperties } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronsRightLeft, GripVertical } from "lucide-react";
import type { SimplifiedColumn } from "@/features/column/types";
import {
  DndActiveDragTypeContext,
  DndOverColumnIdContext,
} from "@/providers/dnd-context";
import { useTaskStore } from "@/features/task/stores/task.store";
import columnStatusOptions from "../data/column-status-options";

interface CollapsedColumnProps {
  boardId: string;
  column: SimplifiedColumn;
  initialTasksCount: number;
  onExpand: () => void;
  disabledDrag?: boolean;
}

export default function CollapsedColumn({
  boardId,
  column,
  initialTasksCount,
  onExpand,
  disabledDrag = false,
}: CollapsedColumnProps) {
  const { id: columnId, status: columnStatus } = column;
  const tasksCount = useTaskStore((state) => {
    if (state.activeBoardId !== boardId) return initialTasksCount;
    return (
      state.columnPages[columnId]?.totalCount ??
      state.columnTaskIds[columnId]?.length ??
      initialTasksCount
    );
  });
  const statusMeta =
    columnStatusOptions[columnStatus as keyof typeof columnStatusOptions];
  const Icon = statusMeta?.icon;
  const color = statusMeta?.color;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isOver,
    isDragging,
  } = useSortable({
    id: columnId,
    disabled: disabledDrag,
    data: { type: "column" },
  });

  const activeDragType = useContext(DndActiveDragTypeContext);
  const overColumnId = useContext(DndOverColumnIdContext);
  const isAnyDragActive = activeDragType !== null;
  const isTaskDragActive = activeDragType === "task";
  const isTaskColumnDropTarget =
    isTaskDragActive && (isOver || overColumnId === columnId);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={
        {
          ...style,
          "--column-drop-color": color ?? "var(--primary)",
        } as CSSProperties
      }
      className={`board-lane group/column relative flex h-full min-h-0 w-12 shrink-0 flex-col items-center justify-between rounded-lg border py-3 transition-[background-color,border-color,box-shadow,width,opacity] duration-200 select-none ${
        isDragging
          ? "border-dashed border-primary/40 bg-muted/25 opacity-40 shadow-none"
          : isOver && !isTaskColumnDropTarget
            ? "ring-primary/25 border-primary/50 bg-primary/[0.03] shadow-md ring-2"
            : isTaskColumnDropTarget
              ? "board-lane-task-drop-target border-primary/45 ring-1 ring-primary/25"
              : isAnyDragActive
                ? "border-border/80 bg-muted/10"
                : "border-border/80 bg-muted/10 hover:border-primary/30 hover:bg-muted/20"
      }`}
    >
      {/* Top: Drag handle + Expand button + Status Icon */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          className="text-muted-foreground/40 hover:text-muted-foreground focus-visible:ring-ring relative flex size-6 touch-none items-center justify-center rounded outline-none after:absolute after:-inset-2 focus-visible:ring-2 active:cursor-grabbing md:after:hidden"
          aria-label="Drag to reorder column"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={13} />
        </button>

        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground size-7 rounded-md"
          onClick={onExpand}
          title={`Expand ${columnStatus}`}
          aria-label={`Expand ${columnStatus} column`}
        >
          <ChevronsRightLeft className="size-3.5" />
        </Button>

        {Icon && (
          <span
            className="flex size-5 items-center justify-center"
            title={columnStatus}
          >
            <Icon size={16} color={color} aria-hidden="true" />
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onExpand}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex flex-1 cursor-pointer items-center justify-center rounded-md py-4 text-xs font-semibold tracking-wider uppercase transition-colors outline-none focus-visible:ring-2 [writing-mode:vertical-rl] rotate-180"
        title={`Click to expand ${columnStatus}`}
      >
        <span className="truncate max-h-52">{columnStatus}</span>
      </button>

      {isTaskColumnDropTarget && (
        <div className="pointer-events-none absolute inset-x-1.5 top-1/2 z-20 flex -translate-y-1/2 justify-center">
          <span className="border-primary/30 bg-background/90 text-primary inline-flex items-center justify-center rounded-md border border-dashed px-1 py-1.5 text-[10px] font-medium shadow-sm backdrop-blur-sm [writing-mode:vertical-rl] rotate-180">
            Drop
          </span>
        </div>
      )}

      <div className="flex flex-col items-center">
        <Badge
          variant="outline"
          animate={false}
          className="h-5 shrink-0 rounded-md px-1.5 text-[0.6875rem] tabular-nums"
          aria-label={`${tasksCount} ${tasksCount === 1 ? "task" : "tasks"}`}
        >
          {tasksCount}
        </Badge>
      </div>
    </Card>
  );
}
