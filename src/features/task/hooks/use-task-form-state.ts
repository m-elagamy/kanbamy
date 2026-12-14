"use client";

import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { toast } from "sonner";
import type { ClientTask, FormMode } from "@/lib/types";
import { taskSchema, type TaskSchema } from "@/features/task/schemas/task";
import { useColumnStore } from "@/features/column/stores/column.store";
import useBoardStore from "@/features/board/stores/board.store";
import useForm from "@/hooks/use-form";
import { useTaskFormAction } from "@/features/task/hooks/use-task-form-action";
import { useWritingImprovement } from "@/features/ai/hooks/use-writing-improvement";
import { suggestTaskTagsAction } from "@/features/ai/actions/ai";
import columnStatusOptions from "@/features/column/data/column-status-options";
import { isTaskTag } from "@/features/task/data/task-tags";

type TaskSchemaWithId = TaskSchema & { id: string };

type UseTaskFormStateOptions = {
  formMode: FormMode;
  task?: ClientTask;
  columnId?: string;
  boardId?: string;
  onClose: () => void;
  onSuccess?: () => void;
};

function resolveBoardId(
  boardId: string | undefined,
  activeBoardId: string | null,
  targetColId: string | undefined,
) {
  if (boardId) return boardId;
  if (activeBoardId) return activeBoardId;
  if (!targetColId) return undefined;

  const columnsByBoard = useColumnStore.getState().columnsByBoard;
  for (const [bId, cols] of Object.entries(columnsByBoard)) {
    if (cols[targetColId]) return bId;
  }
  return undefined;
}

export function useTaskFormState({
  formMode,
  task,
  columnId,
  boardId,
  onClose,
  onSuccess,
}: UseTaskFormStateOptions) {
  const columns = useColumnStore(
    useShallow((state) => {
      if (!boardId) return {};
      return state.columnsByBoard[boardId] || {};
    }),
  );

  const sortedColumns = Object.values(columns).sort((a, b) => a.order - b.order);
  const columnOptions = sortedColumns.map((column) => {
    const statusOption =
      columnStatusOptions[column.status as keyof typeof columnStatusOptions];

    return {
      id: column.id,
      label: column.status,
      icon: statusOption?.icon,
      iconColor: statusOption?.color,
    };
  });

  const initialTags = (task?.tags ?? []).filter(isTaskTag);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTags);
  const [titleValue, setTitleValue] = useState(task?.title ?? "");
  const [descriptionValue, setDescriptionValue] = useState(
    task?.description ?? "",
  );

  const activeBoardId = useBoardStore((state) => state.activeBoardId);
  const resolvedBoardId = resolveBoardId(
    boardId,
    activeBoardId,
    task?.columnId ?? columnId,
  );

  const parentBoard = useBoardStore(
    useShallow((state) =>
      resolvedBoardId ? state.boards[resolvedBoardId] : undefined,
    ),
  );
  const boardName = parentBoard?.title?.trim() || undefined;
  const boardDescription = parentBoard?.description?.trim() || undefined;

  const {
    formValues: taskFormData,
    handleOnChange,
    formRef,
    errors,
    clearGenericError,
    validateBeforeSubmit,
  } = useForm<TaskSchemaWithId, TaskSchema>(
    {
      id: task?.id ?? "",
      title: task?.title ?? "",
      description: task?.description ?? "",
      priority: task?.priority ?? "medium",
      columnId: task?.columnId ?? columnId ?? sortedColumns[0]?.id ?? "",
      tags: initialTags,
    },
    taskSchema,
  );

  const handleTitleChange = (value: string) => {
    setTitleValue(value);
    handleOnChange("title", value);
  };

  const handleDescriptionChange = (value: string) => {
    setDescriptionValue(value);
    handleOnChange("description", value);
  };

  const {
    isImprovingTitle,
    isImprovingDescription,
    isImproving,
    handleImproveTitle,
    handleImproveDescription,
  } = useWritingImprovement({
    scope: "task",
    title: titleValue,
    description: descriptionValue,
    boardName,
    boardDescription,
    onApplyTitle: handleTitleChange,
    onApplyDescription: handleDescriptionChange,
  });

  const { handleFormAction, isEditMode, isLoading } = useTaskFormAction({
    task,
    formMode,
    columnId,
    onClose: () => {
      onSuccess?.();
      onClose();
    },
    validateBeforeSubmit,
  });

  const showColumnSelector =
    Boolean(boardId) && (formMode === "edit" || !columnId);
  const [selectedColumnId, setSelectedColumnId] = useState(
    taskFormData.columnId,
  );
  const [isSuggestingTags, setIsSuggestingTags] = useState(false);
  const [isColumnSelectOpen, setIsColumnSelectOpen] = useState(false);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);

  const handleTagsChange = (tags: string[]) => {
    setSelectedTags(tags);
    clearGenericError();
  };

  const handleSuggestTags = async () => {
    const currentTitle = titleValue.trim();
    if (!currentTitle) {
      toast.info("Please enter a task title first.");
      return;
    }

    setIsSuggestingTags(true);
    try {
      const result = await suggestTaskTagsAction(
        currentTitle,
        descriptionValue,
      );

      if (!result.success || !result.fields) {
        toast.error(result.message || "Failed to suggest tags.");
        return;
      }

      const suggestedTags = result.fields;
      if (suggestedTags.length === 0) {
        toast.info("No matching tags found for this task.");
        return;
      }

      const hasNewTags = suggestedTags.some(
        (tag) => !selectedTags.includes(tag),
      );

      if (!hasNewTags) {
        toast.info("All suggested tags are already added.");
        return;
      }

      handleTagsChange(Array.from(new Set([...selectedTags, ...suggestedTags])));
    } catch {
      toast.error("Failed to suggest tags with AI.");
    } finally {
      setIsSuggestingTags(false);
    }
  };

  const handleColumnChange = (value: string) => {
    setSelectedColumnId(value);
    handleOnChange("columnId", value);
  };

  const handleColumnCreated = (createdColumnId: string) => {
    setSelectedColumnId(createdColumnId);
    handleOnChange("columnId", createdColumnId);
    setIsColumnSelectOpen(false);
  };

  return {
    formRef,
    errors,
    taskFormData,
    handleOnChange,
    handleFormAction,
    isEditMode,
    isLoading,
    titleValue,
    handleTitleChange,
    descriptionValue,
    handleDescriptionChange,
    isImprovingTitle,
    isImprovingDescription,
    isImproving,
    handleImproveTitle,
    handleImproveDescription,
    columnOptions,
    showColumnSelector,
    selectedColumnId,
    isColumnSelectOpen,
    setIsColumnSelectOpen,
    isAddColumnOpen,
    setIsAddColumnOpen,
    handleColumnChange,
    handleColumnCreated,
    selectedTags,
    handleTagsChange,
    isSuggestingTags,
    handleSuggestTags,
  };
}
