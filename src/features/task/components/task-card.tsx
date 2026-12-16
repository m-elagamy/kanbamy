"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CheckCircle2, GripVertical } from "lucide-react";
import type { ClientTask } from "@/lib/types";
import TaskActions from "./task-actions";
import useLoadingStore from "@/lib/stores/loading";
import { useTaskStore } from "@/features/task/stores/task.store";
import PrioritySelector from "./priority-selector";
import TagBadge from "@/components/shared/tag-badge";
import { cn } from "@/lib/utils";
import { updateUrlSearchParam } from "@/lib/workspace/url";
import { getTaskTagOption } from "@/features/task/data/task-tags";
import TaskColumnAge from "./task-column-age";
import { DndActiveDragTypeContext } from "@/providers/dnd-context";

type TaskCardProps = {
  task: ClientTask;
  columnId?: string | null;
  isDragging?: boolean;
  isFocused?: boolean;
  showColumnAge?: boolean;
  isCompleted?: boolean;
  isDragDisabled?: boolean;
};

const getPriorityBorderClass = (
  priority: string,
  isHoverable: boolean,
  isActive: boolean,
) => {
  const classes = {
    high: isActive
      ? "border-s-2 border-s-destructive/90"
      : isHoverable
        ? "border-s-2 border-s-destructive/55 hover:border-s-destructive/80"
        : "border-s-2 border-s-destructive/55",
    medium: isActive
      ? "border-s-2 border-s-amber-500/85"
      : isHoverable
        ? "border-s-2 border-s-amber-500/50 hover:border-s-amber-500/75"
        : "border-s-2 border-s-amber-500/50",
    low: isActive
      ? "border-s-2 border-s-sky-400/80"
      : isHoverable
        ? "border-s-2 border-s-sky-400/45 hover:border-s-sky-400/70"
        : "border-s-2 border-s-sky-400/45",
  };

  return classes[priority as keyof typeof classes] ?? "border-s-border/70";
};

const getPrioritySheenClasses = (priority: string, isActive: boolean) => {
  const classes = {
    high: {
      hairline: isActive ? "via-destructive/95" : "via-destructive/55",
      glow: isActive
        ? "from-destructive/[0.11] via-destructive/[0.03] h-14"
        : "from-destructive/[0.035] via-destructive/[0.008] h-8",
    },
    medium: {
      hairline: isActive ? "via-amber-500/95" : "via-amber-500/55",
      glow: isActive
        ? "from-amber-500/[0.11] via-amber-500/[0.03] h-14"
        : "from-amber-500/[0.035] via-amber-500/[0.008] h-8",
    },
    low: {
      hairline: isActive ? "via-sky-400/95" : "via-sky-400/55",
      glow: isActive
        ? "from-sky-400/[0.11] via-sky-400/[0.03] h-14"
        : "from-sky-400/[0.035] via-sky-400/[0.008] h-8",
    },
  };

  return (
    classes[priority as keyof typeof classes] ?? {
      hairline: isActive ? "via-primary/95" : "via-primary/55",
      glow: isActive
        ? "from-primary/[0.11] via-primary/[0.03] h-14"
        : "from-primary/[0.035] via-primary/[0.008] h-8",
    }
  );
};

const TaskCard = ({
  task,
  columnId,
  isDragging = false,
  isFocused = false,
  showColumnAge = true,
  isCompleted = false,
  isDragDisabled = false,
}: TaskCardProps) => {
  const pathname = usePathname();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isHighlightDismissed, setIsHighlightDismissed] = useState(false);
  const [lastFocusedTaskId, setLastFocusedTaskId] = useState<string | null>(
    isFocused ? task.id : null,
  );

  if (isFocused && lastFocusedTaskId !== task.id) {
    setLastFocusedTaskId(task.id);
    setIsHighlightDismissed(false);
  } else if (!isFocused && lastFocusedTaskId !== null) {
    setLastFocusedTaskId(null);
    setIsHighlightDismissed(false);
  }

  const showFocus = isFocused && !isHighlightDismissed;
  const isSelected = useTaskStore((state) => state.selectedTaskId === task.id);
  const setSelectedTaskId = useTaskStore((state) => state.setSelectedTaskId);
  const setEditingTaskId = useTaskStore((state) => state.setEditingTaskId);
  const isUpdating = useLoadingStore((state) =>
    state.isLoading("task", "updating", task.id),
  );

  const openTask = () => {
    if (!columnId || isDragging) return;
    setSelectedTaskId(task.id);
    updateUrlSearchParam(pathname, "focus", task.id);
  };

  const canDrag = Boolean(columnId) && !isUpdating && !isDragDisabled;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
    isOver,
  } = useSortable({
    id: task.id,
    disabled: !canDrag,
    data: { type: "task" },
  });

  const activeDragType = useContext(DndActiveDragTypeContext);

  const isAnyDragActive = activeDragType !== null;
  const isTaskDragActive = activeDragType === "task";
  const isDragSource = !isDragging && isSortableDragging;
  const isDropTarget = isTaskDragActive && isOver && !isSortableDragging;
  const isCardActive = !isDragSource && (isSelected || showFocus);

  const style =
    !isTaskDragActive && transform
      ? {
          transform: CSS.Transform.toString(transform),
          transition,
        }
      : undefined;

  const setCardRef = useCallback(
    (node: HTMLDivElement | null) => {
      cardRef.current = node;
      setNodeRef(node);
    },
    [setNodeRef],
  );

  useEffect(() => {
    if (!isFocused || !cardRef.current) return;

    cardRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });

    const timeout = window.setTimeout(() => {
      setIsHighlightDismissed(true);
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [isFocused]);

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && event.key === "Enter") {
      event.preventDefault();
      openTask();
      return;
    }
    listeners?.onKeyDown?.(event);
  };

  const isHoverable = !isAnyDragActive && !isDragSource && !isDragging;
  const prioritySheen = getPrioritySheenClasses(task.priority, isCardActive);
  const cardClassName = cn(
    "group/task relative touch-manipulation rounded-lg border px-3 py-2.5 shadow-xs outline-none",
    columnId && !isDragging && !isDropTarget && "task-card-content-visibility",
    "border-border/80 bg-card",
    !isDragSource && getPriorityBorderClass(task.priority, isHoverable, isCardActive),
    "transition-[background-color,border-color,box-shadow,transform,opacity] duration-200 ease-out",
    "focus-visible:ring-2 focus-visible:ring-ring",
    columnId && !isDragging && "cursor-pointer",
    isHoverable &&
      "hover:-translate-y-px hover:shadow-md hover:shadow-black/5 dark:hover:shadow-black/30",
    isDragSource &&
      "border-dashed border-primary/40 bg-primary/[0.03] shadow-none",
    isDragging &&
      "z-50 rotate-[0.6deg] scale-[1.015] cursor-grabbing border-t-primary/35 border-e-primary/35 border-b-primary/35 bg-card/80 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.35)] dark:shadow-[0_22px_52px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md",
    isDropTarget && "border-primary/35 bg-primary/[0.02]",
    isCardActive &&
      "z-10 -translate-y-px bg-accent/25 shadow-md shadow-black/10 dark:shadow-black/40",
  );

  return (
    <div
      data-task-card={columnId ? "true" : undefined}
      className={cardClassName}
      ref={setCardRef}
      style={style}
      {...(canDrag ? attributes : {})}
      {...(canDrag ? listeners : {})}
      role={columnId ? "button" : undefined}
      tabIndex={columnId ? 0 : -1}
      aria-label={
        columnId ? `${task.title}. Press Enter to open.` : undefined
      }
      onClick={openTask}
      onKeyDown={handleCardKeyDown}
    >
      {/* Drop target insertion line */}
      {isDropTarget && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[6px] inset-x-3 z-20 flex items-center"
        >
          <span className="to-primary/55 h-px flex-1 bg-linear-to-r from-transparent" />
          <span className="bg-primary/75 mx-1 size-1.5 shrink-0 rounded-full" />
          <span className="from-primary/55 h-px flex-1 bg-linear-to-r to-transparent" />
        </div>
      )}

      {/* Overhead light sheen on hover / active */}
      {(isHoverable || isCardActive) && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden rounded-lg transition-opacity duration-300",
            isCardActive
              ? "opacity-100"
              : "opacity-0 group-hover/task:opacity-100",
          )}
        >
          <div
            className={cn(
              "h-px bg-linear-to-r from-transparent to-transparent",
              prioritySheen.hairline,
            )}
          />
          <div
            className={cn(
              "bg-linear-to-b to-transparent",
              prioritySheen.glow,
            )}
          />
        </div>
      )}

      <div
        className={cn(
          "relative z-10 space-y-2 transition-opacity duration-150",
          isDragSource && "opacity-40",
        )}
      >
        <div className="flex items-start gap-1.5">
          {columnId && !isDragging && (
            <span
              aria-hidden="true"
              className="text-muted-foreground/45 mt-0.5 flex w-4 shrink-0 items-center justify-center [@media(hover:hover)]:hidden"
            >
              <GripVertical size={14} />
            </span>
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-start gap-1.5">
              {isCompleted && (
                <CheckCircle2
                  className="animate-in fade-in zoom-in-75 mt-0.5 size-4 shrink-0 text-emerald-600/80 duration-200 dark:text-emerald-400/80"
                  aria-hidden="true"
                />
              )}
              <h3
                className={cn(
                  "min-w-0 text-sm leading-5 font-semibold transition-colors duration-150",
                  !isAnyDragActive &&
                    "group-hover/task:text-primary group-has-[[data-no-overlay]:hover]/task:text-foreground",
                  isCompleted
                    ? "text-muted-foreground/90 decoration-muted-foreground/45 line-through"
                    : isCardActive
                      ? "text-primary"
                      : "text-foreground",
                  task.title.length > 30 && "line-clamp-2",
                )}
                title={task.title}
              >
                {task.title}
              </h3>
            </div>
            {task.description && (
              <p className="text-muted-foreground line-clamp-1 text-xs leading-4">
                {task.description}
              </p>
            )}
          </div>
          {columnId && !isDragging && (
            <div
              data-no-overlay
              className="relative z-30 shrink-0"
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              {isCardActive && (
                <span
                  aria-hidden="true"
                  className="bg-primary pointer-events-none absolute top-1.5 right-1.5 size-1.5 rounded-full shadow-[0_0_6px_var(--primary)] transition-opacity [@media(hover:hover)]:group-focus-within/task:opacity-0 [@media(hover:hover)]:group-hover/task:opacity-0 [@media(hover:none)]:hidden"
                />
              )}
              <div className="[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:group-focus-within/task:opacity-100 [@media(hover:hover)]:group-hover/task:opacity-100">
                <TaskActions
                  task={task}
                  columnId={columnId}
                  onViewDetails={openTask}
                  onEdit={() => setEditingTaskId(task.id)}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <PrioritySelector
              priority={task.priority}
              showLabel={false}
              className="shrink-0"
            />
            {task.tags && task.tags.length > 0 && (
              <div
                className={cn(
                  "flex min-w-0 items-center gap-1",
                  isCompleted &&
                    "opacity-65 transition-opacity group-hover/task:opacity-100",
                )}
              >
                {task.tags.slice(0, 2).map((tag) => (
                  <TagBadge key={tag} tag={tag} size="sm" />
                ))}
                {task.tags.length > 2 && (
                  <span
                    className="border-border/50 bg-muted/30 text-muted-foreground inline-flex shrink-0 items-center rounded-md border px-1 py-0.5 text-[0.625rem] leading-none font-normal tabular-nums"
                    title={task.tags
                      .slice(2)
                      .map((tag) => getTaskTagOption(tag).label)
                      .join(", ")}
                  >
                    +{task.tags.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>

          {showColumnAge && (
            <div className="text-muted-foreground shrink-0 text-xs">
              <TaskColumnAge columnEnteredAt={task.columnEnteredAt} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
