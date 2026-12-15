import { useContext, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useShallow } from "zustand/react/shallow";
import { AnimatePresence, motion } from "motion/react";
import {
  DndActiveDragTypeContext,
  DndIsOverTaskContext,
  DndOverColumnIdContext,
} from "@/providers/dnd-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { SimplifiedColumn } from "@/features/column/types";
import {
  type BoardFilters,
  areBoardFiltersEqual,
} from "@/features/task/types";
import type { ClientTask } from "@/lib/types";
import { useTaskStore } from "@/features/task/stores/task.store";
import ColumnHeader from "./column-header";
import NoTasksMessage from "@/features/task/components/no-tasks-message";
import TaskCard from "@/features/task/components/task-card";
import { getColumnTasksPageAction } from "@/features/task/actions/task";
import { TASKS_PAGE_SIZE, TERMINAL_COLUMN_STATUSES } from "@/lib/constants";
import useLoadingStore from "@/lib/stores/loading";
import QuickAddTask from "@/features/task/components/quick-add-task";
import columnStatusOptions from "../data/column-status-options";

type ColumnCardProps = {
  boardId: string;
  column: SimplifiedColumn;
  focusedTaskId?: string;
  initialTasks?: ClientTask[];
  hasInitialData?: boolean;
  filters: BoardFilters;
  onToggleCollapse?: () => void;
};

const EMPTY_TASK_IDS: string[] = [];

const ColumnCard = ({
  boardId,
  column,
  focusedTaskId,
  initialTasks = [],
  hasInitialData = false,
  filters,
  onToggleCollapse,
}: ColumnCardProps) => {
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const isReordering = useLoadingStore((state) =>
    state.isLoading("column", "updating"),
  );
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isOver,
    isDragging,
  } = useSortable({
    id: column.id,
    disabled: isReordering,
    data: { type: "column" },
  });
  const activeDragType = useContext(DndActiveDragTypeContext);
  const overColumnId = useContext(DndOverColumnIdContext);
  const isAnyDragActive = activeDragType !== null;
  const isTaskDragActive = activeDragType === "task";
  const isOverTask = useContext(DndIsOverTaskContext);
  const isTaskOver = isTaskDragActive && isOverTask;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const {
    activeBoardId: taskBoardId,
    page,
    replaceColumnTaskPage,
    appendColumnTaskPage,
    setColumnPageLoading,
    setColumnPageError,
  } = useTaskStore(
    useShallow((state) => ({
      activeBoardId: state.activeBoardId,
      page: state.columnPages[column.id],
      replaceColumnTaskPage: state.replaceColumnTaskPage,
      appendColumnTaskPage: state.appendColumnTaskPage,
      setColumnPageLoading: state.setColumnPageLoading,
      setColumnPageError: state.setColumnPageError,
    })),
  );
  const tasks = useTaskStore(
    useShallow((state) => {
      if (state.activeBoardId !== boardId) return initialTasks;
      const ids = state.columnTaskIds[column.id] ?? EMPTY_TASK_IDS;
      return ids.map((id) => state.tasks[id]).filter(Boolean);
    }),
  );
  const activePriorities = filters.priorities;
  const activeTags = filters.tags;
  const activePage = taskBoardId === boardId ? page : undefined;
  const isCurrentPage = activePage
    ? areBoardFiltersEqual(activePage.filter, filters)
    : false;
  const taskPage = activePage ?? {
    nextCursor: null,
    totalCount: initialTasks.length,
    isLoading: false,
    error: null,
    filter: filters,
  };
  const matchesFilters = (task: ClientTask) => {
    if (
      filters.priorities.length > 0 &&
      !filters.priorities.includes(task.priority)
    ) {
      return false;
    }
    if (filters.tags.length > 0) {
      if (!task.tags || !task.tags.some((t) => filters.tags.includes(t))) {
        return false;
      }
    }
    return true;
  };
  const visibleTasks = activePage
    ? isCurrentPage
      ? tasks
      : tasks.filter(matchesFilters)
    : initialTasks.filter(matchesFilters);
  const nextCursor = isCurrentPage ? (activePage?.nextCursor ?? null) : null;
  const columnColor =
    columnStatusOptions[column.status as keyof typeof columnStatusOptions]
      ?.color;

  const handleRetry = async () => {
    setColumnPageLoading(column.id, true);
    try {
      const result = await getColumnTasksPageAction(
        column.id,
        null,
        TASKS_PAGE_SIZE,
        activePriorities,
        activeTags,
      );
      if (useTaskStore.getState().activeBoardId !== boardId) return;
      if (!result.success || !result.fields) {
        setColumnPageError(column.id, result.message);
        return;
      }
      replaceColumnTaskPage(
        column.id,
        result.fields.items,
        result.fields.nextCursor,
        filters,
        result.fields.totalCount,
      );
    } catch {
      setColumnPageError(column.id, "Failed to load tasks.");
    }
  };

  const loadMore = async () => {
    if (!nextCursor || activePage?.isLoading) return;
    setColumnPageLoading(column.id, true);

    try {
      const result = await getColumnTasksPageAction(
        column.id,
        nextCursor,
        TASKS_PAGE_SIZE,
        activePriorities,
        activeTags,
      );
      if (useTaskStore.getState().activeBoardId !== boardId) return;
      if (!result.success || !result.fields) {
        setColumnPageError(column.id, result.message);
        return;
      }
      appendColumnTaskPage(
        column.id,
        result.fields.items,
        result.fields.nextCursor,
      );
    } catch {
      setColumnPageError(column.id, "Failed to load more tasks.");
    }
  };

  const loadMoreLatestRef = useRef(loadMore);
  useEffect(() => {
    loadMoreLatestRef.current = loadMore;
  });

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !nextCursor || activePage?.isLoading || activePage?.error)
      return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void loadMoreLatestRef.current();
      },
      { root: scrollContainerRef.current, rootMargin: "120px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [nextCursor, activePage?.error, activePage?.isLoading]);

  const taskIds = visibleTasks.map((task) => task.id);
  const isInitialLoading =
    !hasInitialData &&
    Boolean(activePage) &&
    (!isCurrentPage || (taskPage.isLoading && !tasks.length));
  const isTaskColumnDropTarget =
    isTaskDragActive &&
    overColumnId === column.id &&
    !isInitialLoading &&
    !taskPage.error;
  const isBottomDropTarget =
    isTaskColumnDropTarget && isOver && !isTaskOver;

  const isEmptyColumn =
    !isInitialLoading &&
    !(taskPage.error && visibleTasks.length === 0) &&
    (taskPage.totalCount === 0 || visibleTasks.length === 0);

  const scrollToBottom = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  };

  const openQuickAdd = () => {
    setIsQuickAddOpen(true);
    if (nextCursor) {
      scrollContainerRef.current?.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } else {
      setTimeout(scrollToBottom, 60);
    }
  };

  return (
    <Card
      className={`board-lane group/column relative h-full min-h-0 w-[calc(100vw-4.5rem)] max-w-72 shrink-0 snap-start gap-0 overflow-hidden rounded-lg border py-0 transition-[background-color,border-color,box-shadow,transform,opacity] duration-200 md:w-[var(--board-column-width)] md:max-w-none ${
        isDragging
          ? "border-dashed border-primary/40 bg-muted/25 shadow-none"
          : isOver && !isTaskColumnDropTarget
            ? "ring-primary/25 border-primary/50 bg-primary/[0.03] shadow-md ring-2"
            : isTaskColumnDropTarget
              ? "board-lane-task-drop-target"
              : isAnyDragActive
                ? "border-border/80"
                : "border-border/80 hover:border-primary/30"
      }`}
      ref={setNodeRef}
      style={
        {
          ...style,
          "--column-drop-color": columnColor ?? "var(--primary)",
        } as CSSProperties
      }
    >
      {isTaskColumnDropTarget && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 opacity-90"
          style={{
            background: `linear-gradient(to right, transparent, ${columnColor ?? "var(--primary)"}, transparent)`,
          }}
        />
      )}

      <div
        className={
          isDragging
            ? "pointer-events-none flex h-full min-h-0 flex-col opacity-20 transition-opacity duration-150"
            : "flex h-full min-h-0 flex-col"
        }
      >
      <ColumnHeader
        column={column}
        tasksCount={
          isCurrentPage
            ? (activePage?.totalCount ?? tasks.length)
            : visibleTasks.length
        }
        dragHandleProps={{ attributes, listeners }}
        onQuickAdd={openQuickAdd}
        onToggleCollapse={onToggleCollapse}
      />

      {isTaskColumnDropTarget && visibleTasks.length === 0 && (
        <div className="pointer-events-none absolute inset-x-3 top-16 z-20 flex justify-center">
          <span className="border-primary/35 bg-background/95 text-primary inline-flex items-center gap-1.5 rounded-full border border-dashed px-3 py-1 text-xs font-medium shadow-sm backdrop-blur-md">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: columnColor ?? "var(--primary)" }}
              aria-hidden="true"
            />
            Drop task here
          </span>
        </div>
      )}

      <CardContent
        ref={scrollContainerRef}
        className="board-lane-body scrollbar-thumb-border flex-1 scrollbar-thin scrollbar-track-transparent space-y-2.5 overflow-y-auto p-3"
      >
        <AnimatePresence mode="wait" initial={false}>
          {Boolean(nextCursor) && isQuickAddOpen && (
            <QuickAddTask
              key="quick-add-top"
              columnId={column.id}
              onClose={() => setIsQuickAddOpen(false)}
              priorityFilter={
                filters.priorities.length === 1 ? filters.priorities[0] : "all"
              }
            />
          )}
        </AnimatePresence>
        {isInitialLoading ? (
          <div className="space-y-3" aria-label="Loading tasks">
            {[0, 1, 2].map((item) => (
              <Skeleton
                key={item}
                className="border-border/80 border-s-border/50 bg-card h-20 w-full rounded-lg border-s-2"
              />
            ))}
          </div>
        ) : taskPage.error && visibleTasks.length === 0 ? (
          <div className="space-y-2 py-8 text-center text-sm">
            <p className="text-muted-foreground">{taskPage.error}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleRetry()}
            >
              Retry
            </Button>
          </div>
        ) : taskPage.totalCount === 0 || visibleTasks.length === 0 ? null : (
          <SortableContext
            items={taskIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2.5">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  columnId={column.id}
                  isFocused={task.id === focusedTaskId}
                  isCompleted={
                    column.status === "Done" || column.status === "Deployed"
                  }
                  showColumnAge={
                    !TERMINAL_COLUMN_STATUSES.includes(column.status)
                  }
                  isDragDisabled={!isCurrentPage || taskPage.isLoading}
                />
              ))}
              {isBottomDropTarget && visibleTasks.length > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none flex items-center px-2 pt-0.5"
                >
                  <span className="to-primary/55 h-px flex-1 bg-linear-to-r from-transparent" />
                  <span className="bg-primary/75 mx-1 size-1.5 shrink-0 rounded-full" />
                  <span className="from-primary/55 h-px flex-1 bg-linear-to-r to-transparent" />
                </div>
              )}
              {nextCursor && !taskPage.error && (
                <div
                  ref={loadMoreRef}
                  className="text-muted-foreground flex min-h-8 items-center justify-center text-xs"
                  aria-live="polite"
                >
                  {taskPage.isLoading ? "Loading more..." : null}
                </div>
              )}
              {nextCursor && taskPage.error && (
                <div className="space-y-1 text-center">
                  <p className="text-destructive text-xs">
                    {activePage?.error}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void loadMore()}
                  >
                    Retry
                  </Button>
                </div>
              )}
            </div>
          </SortableContext>
        )}
        <AnimatePresence mode="wait" initial={false}>
          {!nextCursor && isQuickAddOpen ? (
            <QuickAddTask
              key="quick-add"
              columnId={column.id}
              onClose={() => setIsQuickAddOpen(false)}
              priorityFilter={
                filters.priorities.length === 1 ? filters.priorities[0] : "all"
              }
              onTaskAdded={scrollToBottom}
            />
          ) : isEmptyColumn ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <NoTasksMessage
                onQuickAdd={openQuickAdd}
                isFiltered={
                  filters.priorities.length > 0 || filters.tags.length > 0
                }
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
        {!isInitialLoading && !isQuickAddOpen && taskPage.totalCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-primary h-8 w-full justify-start opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/column:opacity-100 [@media(hover:hover)]:group-hover/column:opacity-100"
            onClick={openQuickAdd}
          >
            <Plus aria-hidden="true" />
            Create
          </Button>
        )}
      </CardContent>

      <div className="from-background/50 pointer-events-none absolute right-0 bottom-0 left-0 h-4 bg-gradient-to-t to-transparent" />
      </div>
    </Card>
  );
};

export default ColumnCard;
