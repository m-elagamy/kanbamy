"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useSearchParams } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useInitializeBoardData } from "@/features/board/hooks/use-initialize-board";
import type { SimplifiedBoard } from "@/features/board/types";
import type { SimplifiedColumn } from "@/features/column/types";
import type { ClientTask } from "@/lib/types";
import type { Priority } from "@prisma/client";
import {
  type BoardFilters,
  areBoardFiltersEqual,
  getBoardFilterKey,
} from "@/features/task/types";
import { useTaskStore } from "@/features/task/stores/task.store";
import { getFilteredBoardTasksAction } from "@/features/task/actions/task";
import handleOnError from "@/lib/utils/handle-on-error";
import { cn } from "@/lib/utils";
import BoardHeader from "./board-header";
import ColumnsWrapper from "@/features/column/components";
import BoardContainer from "./board-container";
import TaskModal from "@/features/task/components/task-modal";

const TaskDetailSheet = dynamic(() => import("@/features/task/components/task-details-sheet"), {
  ssr: false,
});

const VALID_PRIORITIES = new Set(["low", "medium", "high"]);

function parseFiltersFromSearchParams(searchParams: URLSearchParams): BoardFilters {
  const priorityParam = searchParams.get("priority") || searchParams.get("priorities");
  const tagsParam = searchParams.get("tags") || searchParams.get("tag");

  const priorities = priorityParam
    ? (priorityParam
        .split(",")
        .map((p) => p.trim().toLowerCase())
        .filter((p) => VALID_PRIORITIES.has(p)) as Priority[])
    : [];

  const tags = tagsParam
    ? tagsParam
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return { priorities, tags };
}

type BoardLayoutProps = {
  initialBoard: SimplifiedBoard & {
    columns: (SimplifiedColumn & {
      tasks: ClientTask[];
      totalCount: number;
      nextCursor: string | null;
    })[];
  };
  linkedTask?: ClientTask | null;
  focusedTaskId?: string;
  animateEntry?: boolean;
  clearEntryQuery?: boolean;
  renderContainer?: boolean;
};

export default function BoardLayout({
  initialBoard,
  linkedTask,
  focusedTaskId,
  animateEntry = false,
  clearEntryQuery = false,
  renderContainer = true,
}: BoardLayoutProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hasInitializedTaskPages } = useInitializeBoardData(initialBoard);
  const [isLinkedTaskOpen, setIsLinkedTaskOpen] = useState(Boolean(linkedTask));

  const selectedTaskId = useTaskStore((state) => state.selectedTaskId);
  const editingTaskId = useTaskStore((state) => state.editingTaskId);
  const setSelectedTaskId = useTaskStore((state) => state.setSelectedTaskId);
  const setEditingTaskId = useTaskStore((state) => state.setEditingTaskId);

  const selectedTask = useTaskStore((state) =>
    selectedTaskId ? state.tasks[selectedTaskId] : null,
  );
  const [cachedSelectedTask, setCachedSelectedTask] = useState(selectedTask);

  if (selectedTask && cachedSelectedTask !== selectedTask) {
    setCachedSelectedTask(selectedTask);
  }

  useEffect(() => {
    if (selectedTask || !cachedSelectedTask) return;
    const timeout = window.setTimeout(() => {
      setCachedSelectedTask(null);
    }, 320);
    return () => window.clearTimeout(timeout);
  }, [selectedTask, cachedSelectedTask]);

  const activeDetailTask = selectedTask ?? cachedSelectedTask;
  const editingTask = useTaskStore((state) =>
    editingTaskId ? state.tasks[editingTaskId] : null,
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextTaskId = params.get("task") ?? params.get("focus") ?? focusedTaskId ?? null;
    if (useTaskStore.getState().selectedTaskId !== nextTaskId) {
      setSelectedTaskId(nextTaskId);
    }

    return () => {
      const store = useTaskStore.getState();
      if (store.selectedTaskId !== null) setSelectedTaskId(null);
      if (store.editingTaskId !== null) setEditingTaskId(null);
    };
  }, [focusedTaskId, setSelectedTaskId, setEditingTaskId]);

  const [filters, setFilters] = useState<BoardFilters>(() =>
    parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString())),
  );

  const {
    replaceBoardTaskPages,
    restoreBoardFilterFromCache,
    setBoardPagesLoading,
  } = useTaskStore(
    useShallow((state) => ({
      replaceBoardTaskPages: state.replaceBoardTaskPages,
      restoreBoardFilterFromCache: state.restoreBoardFilterFromCache,
      setBoardPagesLoading: state.setBoardPagesLoading,
    })),
  );

  const handleFiltersChange = (newFilters: BoardFilters) => {
    setFilters(newFilters);

    const params = new URLSearchParams(window.location.search);
    if (newFilters.priorities.length > 0) {
      params.set("priority", newFilters.priorities.join(","));
    } else {
      params.delete("priority");
      params.delete("priorities");
    }

    if (newFilters.tags.length > 0) {
      params.set("tags", newFilters.tags.join(","));
    } else {
      params.delete("tags");
      params.delete("tag");
    }

    const queryString = params.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
    window.history.replaceState(null, "", newUrl);
  };

  useEffect(() => {
    const onPopState = () => {
      const urlFilters = parseFiltersFromSearchParams(
        new URLSearchParams(window.location.search),
      );
      setFilters(urlFilters);
      const urlParams = new URLSearchParams(window.location.search);
      const taskId = urlParams.get("task") ?? urlParams.get("focus");
      setSelectedTaskId(taskId || null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setSelectedTaskId]);

  const clearTaskQueryParam = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete("task");
    params.delete("focus");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  const handleDetailOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedTaskId(null);
      clearTaskQueryParam();
    }
  };

  const handleEditFromDetail = () => {
    const currentId = selectedTaskId;
    setSelectedTaskId(null);
    setEditingTaskId(currentId);
    clearTaskQueryParam();
  };

  const handleEditModalOpenChange = (open: boolean) => {
    if (!open) {
      setEditingTaskId(null);
    }
  };

  const inFlightFilterKeyRef = useRef<string | null>(null);

  const filterKey = getBoardFilterKey(filters);
  const activeFilterKeyRef = useRef(filterKey);
  useEffect(() => {
    activeFilterKeyRef.current = filterKey;
  });

  useEffect(() => {
    if (!hasInitializedTaskPages) return;

    const columnIds = initialBoard.columns.map((c) => c.id);
    const pages = useTaskStore.getState().columnPages;
    const allAlreadyFiltered = columnIds.every(
      (colId) =>
        pages[colId] && areBoardFiltersEqual(pages[colId].filter, filters),
    );
    if (allAlreadyFiltered) return;

    if (inFlightFilterKeyRef.current === filterKey) return;

    const restored = restoreBoardFilterFromCache(columnIds, filters);
    if (restored) return;

    const isClearing = filterKey === "p:|t:";
    const delay = isClearing ? 0 : 250;
    const targetKey = filterKey;
    const targetFilters = filters;

    const loadBoardFilteredPages = async () => {
      inFlightFilterKeyRef.current = targetKey;
      setBoardPagesLoading(columnIds, true);

      try {
        const result = await getFilteredBoardTasksAction(
          initialBoard.id,
          targetFilters.priorities,
          targetFilters.tags,
        );

        if (useTaskStore.getState().activeBoardId !== initialBoard.id) return;
        if (activeFilterKeyRef.current !== targetKey) return;

        if (!result.success || !result.fields) {
          handleOnError(result.message, "Couldn't load all matching tasks");
          setBoardPagesLoading(columnIds, false);
          return;
        }

        replaceBoardTaskPages(result.fields, targetFilters, columnIds);
      } catch (error) {
        if (activeFilterKeyRef.current === targetKey) {
          handleOnError(error, "Couldn't load all matching tasks");
          setBoardPagesLoading(columnIds, false);
        }
      } finally {
        if (inFlightFilterKeyRef.current === targetKey) {
          inFlightFilterKeyRef.current = null;
        }
      }
    };

    const timer = setTimeout(() => {
      void loadBoardFilteredPages();
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [
    filterKey,
    filters,
    hasInitializedTaskPages,
    initialBoard.columns,
    initialBoard.id,
    replaceBoardTaskPages,
    restoreBoardFilterFromCache,
    setBoardPagesLoading,
  ]);

  const isFiltersPending = useTaskStore((state) => {
    if (!hasInitializedTaskPages || state.activeBoardId !== initialBoard.id)
      return false;

    return initialBoard.columns.some((col) => {
      const page = state.columnPages[col.id];
      return Boolean(page?.isLoading);
    });
  });

  useEffect(() => {
    if (animateEntry || clearEntryQuery) {
      const params = new URLSearchParams(window.location.search);
      params.delete("new");
      params.delete("created");
      const query = params.toString();
      const cleanUrl = query ? `${pathname}?${query}` : pathname;
      window.history.replaceState(null, "", cleanUrl);
    }
  }, [animateEntry, clearEntryQuery, pathname]);

  const boardContent = (
    <>
      <BoardHeader
        board={initialBoard}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        isFiltersPending={isFiltersPending}
      />
      <ColumnsWrapper
        boardId={initialBoard.id}
        focusedTaskId={focusedTaskId}
        animateEntry={animateEntry}
        initialColumns={initialBoard.columns}
        filters={filters}
      />
      {activeDetailTask && (
        <TaskDetailSheet
          task={activeDetailTask}
          columnId={activeDetailTask.columnId}
          open={Boolean(selectedTaskId)}
          onOpenChange={handleDetailOpenChange}
          onEdit={handleEditFromDetail}
        />
      )}
      {editingTask && (
        <TaskModal
          mode="edit"
          task={editingTask}
          columnId={editingTask.columnId}
          open={Boolean(editingTaskId)}
          onOpenChange={handleEditModalOpenChange}
        />
      )}
      {linkedTask && initialBoard.id && (
        <TaskModal
          mode="edit"
          task={linkedTask}
          columnId={linkedTask.columnId}
          open={isLinkedTaskOpen}
          onOpenChange={setIsLinkedTaskOpen}
        />
      )}
    </>
  );

  if (renderContainer) {
    return <BoardContainer>{boardContent}</BoardContainer>;
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 flex-col",
        animateEntry &&
          "animate-in fade-in-0 duration-300 ease-out motion-reduce:animate-none",
      )}
    >
      {boardContent}
    </div>
  );
}
