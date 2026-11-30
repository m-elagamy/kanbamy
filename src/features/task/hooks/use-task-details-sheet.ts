"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import type { ClientTask } from "@/lib/types";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTaskFieldUpdate } from "@/features/task/hooks/use-task-field-update";
import { useTaskInlineDescription } from "@/features/task/hooks/use-task-inline-description";
import { useWritingImprovement } from "@/features/ai/hooks/use-writing-improvement";
import { useTaskStore } from "@/features/task/stores/task.store";
import useBoardStore from "@/features/board/stores/board.store";
import { useColumnStore } from "@/features/column/stores/column.store";
import useLoadingStore from "@/lib/stores/loading";
import { TERMINAL_COLUMN_STATUSES } from "@/lib/constants";
import {
  deleteTaskAction,
  updateTaskPositionAction,
} from "@/features/task/actions/task";
import handleOnError from "@/lib/utils/handle-on-error";

type UseTaskDetailsSheetOptions = {
  task: ClientTask;
  columnId?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  isCompleted?: boolean;
};

export function useTaskDetailsSheet({
  task,
  columnId,
  open,
  onOpenChange,
  onEdit,
  isCompleted: initialIsCompleted = false,
}: UseTaskDetailsSheetOptions) {
  const pathname = usePathname();
  const { copied: copiedLink, copy: copyLink } = useCopyToClipboard({
    errorMessage: "Failed to copy link",
  });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const liveTask = useTaskStore((state) => state.tasks[task.id]) ?? task;
  const currentColumnId = liveTask.columnId || columnId;

  const inlineDescription = useTaskInlineDescription({
    task: liveTask,
    columnId: currentColumnId,
  });

  const boardId = useBoardStore((state) => state.activeBoardId);
  const activeBoard = useBoardStore((state) =>
    boardId ? state.boards[boardId] : null,
  );
  const columns = useColumnStore(
    useShallow((state) =>
      boardId ? (state.columnsByBoard[boardId] ?? {}) : {},
    ),
  );

  const currentColumn = currentColumnId ? columns[currentColumnId] : null;
  const currentStatus = currentColumn?.status;

  const isCompleted = currentStatus
    ? currentStatus === "Done" || currentStatus === "Deployed"
    : initialIsCompleted;

  const isTerminalStatus = currentStatus
    ? TERMINAL_COLUMN_STATUSES.includes(currentStatus)
    : false;

  const deleteTask = useTaskStore((state) => state.deleteTask);

  const { isDeleting, isUpdating, setIsLoading } = useLoadingStore(
    useShallow((state) => ({
      isDeleting: state.isLoading("task", "deleting", liveTask.id),
      isUpdating: state.isLoading("task", "updating", liveTask.id),
      setIsLoading: state.setIsLoading,
    })),
  );

  const { isUpdating: isUpdatingField, updateField } = useTaskFieldUpdate({
    task: liveTask,
    columnId: currentColumnId,
  });

  const { isImprovingDescription, handleImproveDescription } =
    useWritingImprovement({
      scope: "task",
      title: liveTask.title,
      description: inlineDescription.value,
      boardName: activeBoard?.title,
      boardDescription: activeBoard?.description ?? undefined,
      onApplyTitle: () => {},
      onApplyDescription: (newDesc) => inlineDescription.setValue(newDesc),
    });

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("focus", liveTask.id);
    url.searchParams.delete("task");
    await copyLink(url.toString());
  };

  const handleDelete = async () => {
    if (isDeleting || isUpdating || !currentColumnId) return;
    setIsLoading("task", "deleting", true, liveTask.id);

    try {
      const result = await deleteTaskAction(liveTask.id);
      if (!result.success) {
        handleOnError(result.message, "Failed to delete task");
        setConfirmDelete(false);
      } else {
        deleteTask(currentColumnId, liveTask.id);
        setConfirmDelete(false);
        onOpenChange(false);
      }
    } catch (error) {
      handleOnError(error, "Failed to delete task");
      setConfirmDelete(false);
    } finally {
      setIsLoading("task", "deleting", false, liveTask.id);
    }
  };

  const handleMove = async (destinationId: string) => {
    if (isUpdating || isDeleting || !currentColumnId) return;
    setIsLoading("task", "updating", true, liveTask.id);
    const store = useTaskStore.getState();

    try {
      const result = await updateTaskPositionAction(
        liveTask.id,
        destinationId,
        null,
        null,
      );
      if (!result.success) {
        handleOnError(result.message, "Failed to move task");
        return;
      }
      if (useBoardStore.getState().activeBoardId === boardId) {
        const destinationHasMore = Boolean(
          store.columnPages[destinationId]?.nextCursor,
        );
        store.moveTaskBetweenColumns(
          liveTask.id,
          currentColumnId,
          destinationId,
          undefined,
          !destinationHasMore,
        );
        if (result.fields) store.updateTask(liveTask.id, result.fields);
      }
    } catch (error) {
      handleOnError(error, "Failed to move task");
    } finally {
      setIsLoading("task", "updating", false, liveTask.id);
    }
  };

  const removeFocusQueryParam = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("focus")) {
      params.delete("focus");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        query ? `${pathname}?${query}` : pathname,
      );
    }
  }, [pathname]);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      removeFocusQueryParam();
      inlineDescription.setIsEditing(false);
    }
    onOpenChange(isOpen);
  };

  const handleEdit = useCallback(() => {
    removeFocusQueryParam();
    onEdit();
  }, [onEdit, removeFocusQueryParam]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        handleEdit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handleEdit]);

  return {
    liveTask,
    currentColumnId,
    columns,
    currentStatus,
    isCompleted,
    isTerminalStatus,
    isDeleting,
    isUpdating,
    isUpdatingField,
    updateField,
    confirmDelete,
    setConfirmDelete,
    copiedLink,
    handleCopyLink,
    handleDelete,
    handleMove,
    handleOpenChange,
    handleEdit,
    inlineDescription,
    isImprovingDescription,
    handleImproveDescription,
  };
}
