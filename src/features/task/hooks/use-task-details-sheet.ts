"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import type { ClientTask } from "@/lib/types";
import type { SimplifiedColumn } from "@/features/column/types";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTaskFieldUpdate } from "@/features/task/hooks/use-task-field-update";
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
import { updateUrlSearchParam } from "@/lib/workspace/url";
import { isEditableTarget } from "@/lib/utils/keyboard";

export type TaskDetailsBoardContext = {
  id: string;
  title: string;
  description?: string | null;
  href?: string;
};

type UseTaskDetailsSheetOptions = {
  task: ClientTask;
  columnId?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  isCompleted?: boolean;
  board?: TaskDetailsBoardContext;
  columns?: Record<string, SimplifiedColumn>;
  onMutate?: () => void;
};

export function useTaskDetailsSheet({
  task,
  columnId,
  open,
  onOpenChange,
  onEdit,
  isCompleted: initialIsCompleted = false,
  board,
  columns: columnsProp,
  onMutate,
}: UseTaskDetailsSheetOptions) {
  const pathname = usePathname();
  const { copied: copiedLink, copy: copyLink } = useCopyToClipboard({
    errorMessage: "Failed to copy link",
  });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [prevTaskProp, setPrevTaskProp] = useState(task);
  const [localTask, setLocalTask] = useState(task);

  if (prevTaskProp !== task) {
    setPrevTaskProp(task);
    setLocalTask(task);
  }

  const storeTask = useTaskStore((state) => state.tasks[task.id]);
  const liveTask = storeTask ?? localTask;
  const currentColumnId = liveTask.columnId || columnId;

  const storeBoardId = useBoardStore((state) => state.activeBoardId);
  const boardId = board?.id ?? storeBoardId;
  const activeBoard = useBoardStore((state) =>
    boardId ? state.boards[boardId] : null,
  );
  const storeColumns = useColumnStore(
    useShallow((state) =>
      boardId ? (state.columnsByBoard[boardId] ?? {}) : {},
    ),
  );
  const columns = columnsProp ?? storeColumns;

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
    onFieldUpdated: (field, value) => {
      setLocalTask((prev) => ({ ...prev, [field]: value }));
      onMutate?.();
    },
  });

  const handleDescriptionUpdated = (description: string) => {
    setLocalTask((prev) => ({ ...prev, description }));
    onMutate?.();
  };

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("task")) {
      url.searchParams.set("focus", liveTask.id);
    }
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
        onMutate?.();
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
    const firstDestinationTaskId = store.columnTaskIds[destinationId]?.[0] ?? null;

    try {
      const result = await updateTaskPositionAction(
        liveTask.id,
        destinationId,
        null,
        firstDestinationTaskId,
      );
      if (!result.success) {
        handleOnError(result.message, "Failed to move task");
        return;
      }
      setLocalTask((prev) => ({
        ...prev,
        columnId: destinationId,
        columnEnteredAt: new Date().toISOString(),
        ...(result.fields ?? {}),
      }));
      if (useBoardStore.getState().activeBoardId === boardId) {
        store.moveTaskBetweenColumns(
          liveTask.id,
          currentColumnId,
          destinationId,
          firstDestinationTaskId ?? undefined,
          true,
        );
        if (result.fields) store.updateTask(liveTask.id, result.fields);
      }
      onMutate?.();
    } catch (error) {
      handleOnError(error, "Failed to move task");
    } finally {
      setIsLoading("task", "updating", false, liveTask.id);
    }
  };

  const removeFocusQueryParam = () => {
    updateUrlSearchParam(pathname, "focus", null);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      removeFocusQueryParam();
    }
    onOpenChange(isOpen);
  };

  const handleEdit = () => {
    removeFocusQueryParam();
    onEdit();
  };

  useEffect(() => {
    if (!open || confirmDelete) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isEditableTarget(event.target)
      ) {
        return;
      }

      if (event.key.toLowerCase() === "e") {
        event.preventDefault();
        handleEdit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- React Compiler handles handleEdit stability
  }, [open, confirmDelete]);

  return {
    liveTask,
    currentColumnId,
    columns,
    currentStatus,
    boardTitle: board?.title ?? activeBoard?.title,
    boardDescription: board?.description ?? activeBoard?.description ?? undefined,
    isCompleted,
    isTerminalStatus,
    isDeleting,
    isUpdating,
    isUpdatingField,
    updateField,
    handleDescriptionUpdated,
    confirmDelete,
    setConfirmDelete,
    copiedLink,
    handleCopyLink,
    handleDelete,
    handleMove,
    handleOpenChange,
    handleEdit,
  };
}
