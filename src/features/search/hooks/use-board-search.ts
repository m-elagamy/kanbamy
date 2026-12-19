"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  getBoardTasksPageAction,
  getWorkspaceTasksPageAction,
} from "@/features/task/actions/task";
import { getUserBoardsPageAction } from "@/features/board/actions/user-boards";
import type { ClientTask, TaskSearchResult } from "@/lib/types";
import type { BoardWithStats } from "@/features/board/types";
import type { BoardSearchState, TaskSearchState } from "../types";
import { useTaskStore } from "@/features/task/stores/task.store";
import { TASKS_PAGE_SIZE } from "@/lib/constants";
import { buildBoardUrl } from "@/lib/workspace/url";
import { hasOpenDialog } from "@/lib/utils/keyboard";

type UseBoardSearchOptions = {
  scope: "board" | "workspace";
  providedBoardId?: string | null;
  workspaceTabs: "all" | "boards";
  enableShortcut: boolean;
  initialBoards?: BoardWithStats[];
  initialBoardsTotalCount?: number;
  basePath: string;
};

export function useBoardSearch({
  scope,
  providedBoardId,
  workspaceTabs,
  enableShortcut,
  initialBoards,
  initialBoardsTotalCount,
  basePath,
}: UseBoardSearchOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"tasks" | "boards">("boards");
  const [taskSearch, setTaskSearch] = useState<TaskSearchState | null>(null);
  const [boardSearch, setBoardSearch] = useState<BoardSearchState | null>(null);
  const [retry, setRetry] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pendingTaskRef = useRef<ClientTask | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const boardId = scope === "board" ? (providedBoardId ?? null) : null;
  const canSearch = scope === "workspace" || Boolean(boardId);
  const normalizedQuery = query.trim();
  const taskSearchKey = `${scope}:${boardId ?? "all"}:${normalizedQuery}`;
  const boardSearchKey = `workspace:${normalizedQuery}`;
  const currentTaskSearch =
    taskSearch?.key === taskSearchKey ? taskSearch : null;
  const storedBoardSearch =
    boardSearch?.key === boardSearchKey ? boardSearch : null;

  const currentBoardSearch =
    storedBoardSearch && normalizedQuery === "" && initialBoards
      ? {
          ...storedBoardSearch,
          items:
            storedBoardSearch.page === 1
              ? initialBoards
              : storedBoardSearch.items.map(
                  (board) =>
                    initialBoards.find(
                      (initialBoard) => initialBoard.id === board.id,
                    ) ?? board,
                ),
          totalCount: initialBoardsTotalCount ?? storedBoardSearch.totalCount,
        }
      : storedBoardSearch;

  const boardsOnly = scope === "workspace" && workspaceTabs === "boards";
  const isBoardTab =
    boardsOnly || (scope === "workspace" && activeTab === "boards");
  const nextCursor = currentTaskSearch?.nextCursor ?? null;
  const hasMoreBoards = Boolean(
    currentBoardSearch &&
    currentBoardSearch.items.length < currentBoardSearch.totalCount,
  );

  useEffect(() => {
    if (!enableShortcut) return;

    const handleShortcut = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.shiftKey ||
        event.altKey ||
        event.key.toLowerCase() !== "k" ||
        !(event.metaKey || event.ctrlKey) ||
        (!open && hasOpenDialog())
      ) {
        return;
      }

      event.preventDefault();
      setOpen((current) => !current);
    };

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [enableShortcut, open]);

  const currentSearch = isBoardTab ? currentBoardSearch : currentTaskSearch;
  const hasCurrentSearch = Boolean(currentSearch);
  const currentSearchError = currentSearch?.error ?? null;

  useEffect(() => {
    if (!open || !canSearch) return;
    if (hasCurrentSearch && !currentSearchError) return;

    let cancelled = false;
    const timeout = setTimeout(
      async () => {
        try {
          if (scope === "workspace" && isBoardTab && initialBoards) {
            const filteredBoards = initialBoards.filter((board) => {
              const searchText =
                `${board.title} ${board.description ?? ""}`.toLowerCase();
              return searchText.includes(normalizedQuery.toLowerCase());
            });

            if (cancelled) return;
            setBoardSearch({
              key: boardSearchKey,
              items: filteredBoards,
              page: 1,
              totalCount: filteredBoards.length,
              error: null,
            });
            return;
          }

          if (scope === "workspace") {
            const initialBoardPage =
              normalizedQuery === "" && initialBoards
                ? {
                    boards: initialBoards,
                    totalCount: initialBoardsTotalCount ?? initialBoards.length,
                  }
                : null;
            const [boardsResult, tasksResult] = await Promise.all([
              isBoardTab
                ? initialBoardPage
                  ? Promise.resolve({
                      success: true as const,
                      message: "",
                      fields: initialBoardPage,
                    })
                  : getUserBoardsPageAction(1, normalizedQuery)
                : Promise.resolve(null),
              !isBoardTab
                ? getWorkspaceTasksPageAction(
                    normalizedQuery,
                    null,
                    TASKS_PAGE_SIZE,
                  )
                : Promise.resolve(null),
            ]);
            if (cancelled) return;

            if (boardsResult) {
              setBoardSearch({
                key: boardSearchKey,
                items: boardsResult.success
                  ? (boardsResult.fields?.boards ?? [])
                  : [],
                page: 1,
                totalCount: boardsResult.success
                  ? (boardsResult.fields?.totalCount ?? 0)
                  : 0,
                error: boardsResult.success ? null : boardsResult.message,
              });
            }
            if (tasksResult) {
              setTaskSearch({
                key: taskSearchKey,
                items: tasksResult.success
                  ? (tasksResult.fields?.items ?? [])
                  : [],
                nextCursor: tasksResult.success
                  ? (tasksResult.fields?.nextCursor ?? null)
                  : null,
                error: tasksResult.success ? null : tasksResult.message,
              });
            }
          } else {
            const result = await getBoardTasksPageAction(
              boardId!,
              normalizedQuery,
              null,
              TASKS_PAGE_SIZE,
            );
            if (cancelled) return;
            setTaskSearch({
              key: taskSearchKey,
              items: result.success ? (result.fields?.items ?? []) : [],
              nextCursor: result.success
                ? (result.fields?.nextCursor ?? null)
                : null,
              error: result.success ? null : result.message,
            });
          }
        } catch {
          if (!cancelled) {
            if (scope === "workspace" && isBoardTab) {
              setBoardSearch({
                key: boardSearchKey,
                items: [],
                page: 1,
                totalCount: 0,
                error: "Search failed. Please try again.",
              });
            } else {
              setTaskSearch({
                key: taskSearchKey,
                items: [],
                nextCursor: null,
                error: "Search failed. Please try again.",
              });
            }
          }
        }
      },
      normalizedQuery ? 250 : 0,
    );

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [
    boardId,
    boardSearchKey,
    canSearch,
    currentSearchError,
    hasCurrentSearch,
    isBoardTab,
    normalizedQuery,
    open,
    retry,
    scope,
    taskSearchKey,
    initialBoards,
    initialBoardsTotalCount,
  ]);

  const handleSelect = (task: TaskSearchResult) => {
    const clientTask: ClientTask = {
      id: task.id,
      createdAt: task.createdAt,
      title: task.title,
      description: task.description,
      priority: task.priority,
      order: task.order,
      tags: task.tags,
      columnId: task.columnId,
      columnEnteredAt: task.columnEnteredAt,
    };
    if (scope === "workspace") {
      setOpen(false);
      router.push(buildBoardUrl(basePath, task.board.id, task.id));
    } else {
      pendingTaskRef.current = clientTask;
      setOpen(false);
    }
  };

  const handleBoardSelect = (board: BoardWithStats) => {
    setOpen(false);
    router.push(buildBoardUrl(basePath, board.id));
  };

  const handleLoadMore = async () => {
    if (
      !canSearch ||
      isLoadingMore ||
      (isBoardTab ? !hasMoreBoards : !nextCursor)
    ) {
      return;
    }

    setIsLoadingMore(true);
    const requestedKey = isBoardTab ? boardSearchKey : taskSearchKey;
    try {
      if (isBoardTab) {
        const nextPage = (currentBoardSearch?.page ?? 1) + 1;
        const result = await getUserBoardsPageAction(nextPage, normalizedQuery);
        if (!result.success || !result.fields) {
          setBoardSearch((current) =>
            current?.key === requestedKey
              ? { ...current, error: result.message }
              : current,
          );
          return;
        }
        const page = result.fields;

        setBoardSearch((current) => {
          if (current?.key !== requestedKey) return current;
          const existingIds = new Set(current.items.map((board) => board.id));
          return {
            ...current,
            items: [
              ...current.items,
              ...page.boards.filter((board) => !existingIds.has(board.id)),
            ],
            page: nextPage,
            totalCount: page.totalCount,
            error: null,
          };
        });
        return;
      }

      const result =
        scope === "workspace"
          ? await getWorkspaceTasksPageAction(
              normalizedQuery,
              nextCursor,
              TASKS_PAGE_SIZE,
            )
          : await getBoardTasksPageAction(
              boardId!,
              normalizedQuery,
              nextCursor,
              TASKS_PAGE_SIZE,
            );
      if (!result.success || !result.fields) {
        setTaskSearch((current) =>
          current?.key === requestedKey
            ? { ...current, error: result.message }
            : current,
        );
        return;
      }
      const page = result.fields;

      setTaskSearch((current) => {
        if (current?.key !== requestedKey) return current;
        const existingIds = new Set(current.items.map((task) => task.id));
        return {
          ...current,
          items: [
            ...current.items,
            ...page.items.filter((task) => !existingIds.has(task.id)),
          ],
          nextCursor: page.nextCursor,
          error: null,
        };
      });
    } catch {
      if (isBoardTab) {
        setBoardSearch((current) =>
          current?.key === requestedKey
            ? { ...current, error: "Search failed. Please try again." }
            : current,
        );
      } else {
        setTaskSearch((current) =>
          current?.key === requestedKey
            ? { ...current, error: "Search failed. Please try again." }
            : current,
        );
      }
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    const target = loadMoreRef.current;
    const error = isBoardTab
      ? currentBoardSearch?.error
      : currentTaskSearch?.error;
    const hasMore = isBoardTab ? hasMoreBoards : Boolean(nextCursor);
    if (!target || !hasMore || isLoadingMore || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void handleLoadMore();
      },
      {
        root: target.closest("[cmdk-list]"),
        rootMargin: "80px",
      },
    );

    observer.observe(target);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- React Compiler handles handleLoadMore stability
  }, [
    currentBoardSearch?.error,
    currentTaskSearch?.error,
    hasMoreBoards,
    isBoardTab,
    isLoadingMore,
    nextCursor,
  ]);

  const handleCloseAutoFocus = (event: Event) => {
    const pendingTask = pendingTaskRef.current;
    if (pendingTask) {
      event.preventDefault();
      pendingTaskRef.current = null;
      useTaskStore.setState((state) => {
        if (!state.tasks[pendingTask.id]) {
          state.tasks[pendingTask.id] = pendingTask;
        }
        state.selectedTaskId = pendingTask.id;
      });
      const params = new URLSearchParams(window.location.search);
      params.set("task", pendingTask.id);
      params.delete("focus");
      window.history.replaceState(
        null,
        "",
        `${pathname}?${params.toString()}`,
      );
    }
    setQuery("");
    setActiveTab("boards");
    setBoardSearch(null);
    setTaskSearch(null);
  };

  const isPending = Boolean(open && canSearch && !currentSearch);

  return {
    open,
    setOpen,
    boardId,
    triggerRef,
    dialogProps: {
      open,
      scope,
      boardsOnly,
      activeTab,
      setActiveTab,
      query,
      setQuery,
      normalizedQuery,
      isBoardTab,
      isPending,
      currentSearch,
      taskResults: currentTaskSearch?.items ?? [],
      boardResults: currentBoardSearch?.items ?? [],
      hasMoreBoards,
      nextCursor,
      isLoadingMore,
      loadMoreRef,
      setTaskSearch,
      setBoardSearch,
      setRetry,
      onTaskSelect: handleSelect,
      onBoardSelect: handleBoardSelect,
      onLoadMore: () => void handleLoadMore(),
      onOpenChange: setOpen,
      onCloseAutoFocus: handleCloseAutoFocus,
    },
  };
}
