"use client";

import { useState } from "react";
import type { ClientTask } from "@/lib/types";
import { useTaskStore } from "@/features/task/stores/task.store";
import useLoadingStore from "@/lib/stores/loading";
import { updateTaskAction } from "@/features/task/actions/task";
import handleOnError from "@/lib/utils/handle-on-error";
import { toast } from "sonner";

export type UpdatableTaskField = "title" | "description" | "priority" | "tags";

export interface UpdateFieldOptions {
  successMessage?: string;
  errorMessage?: string;
  showToast?: boolean;
}

interface UseTaskFieldUpdateProps {
  task: ClientTask;
  columnId?: string | null;
  onFieldUpdated?: <K extends UpdatableTaskField>(
    field: K,
    value: ClientTask[K],
  ) => void;
}

export function useTaskFieldUpdate({
  task,
  columnId,
  onFieldUpdated,
}: UseTaskFieldUpdateProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateField = async <K extends UpdatableTaskField>(
    field: K,
    value: ClientTask[K],
    options: UpdateFieldOptions = {},
  ): Promise<{ success: boolean; message?: string }> => {
    const taskColId = columnId || task.columnId;
    if (!taskColId || isUpdating) {
      return { success: false, message: "Invalid column or already updating" };
    }

    const {
      successMessage,
      errorMessage = `Failed to update ${field}`,
      showToast = true,
    } = options;

    const currentValue = task[field];
    const isUnchanged =
      typeof value === "string"
        ? (value as string).trim() ===
          ((currentValue as string | null) ?? "").trim()
        : JSON.stringify(value) === JSON.stringify(currentValue);

    if (isUnchanged) {
      return { success: true };
    }

    setIsUpdating(true);
    const { setIsLoading } = useLoadingStore.getState();
    setIsLoading("task", "updating", true, task.id);

    const formData = new FormData();
    formData.append("taskId", task.id);
    formData.append(
      "title",
      field === "title" ? (value as string) : task.title,
    );
    const resolvedDesc =
      field === "description"
        ? ((value as string | null) ?? "")
        : (task.description ?? "");
    if (resolvedDesc) {
      formData.append("description", resolvedDesc);
    }
    formData.append(
      "priority",
      field === "priority" ? (value as ClientTask["priority"]) : task.priority,
    );
    formData.append("columnId", taskColId);

    const resolvedTags =
      field === "tags" ? (value as string[]) : (task.tags || []);
    resolvedTags.forEach((tag) => formData.append("tags", tag));

    try {
      const result = await updateTaskAction(formData);
      if (!result.success) {
        if (showToast) {
          handleOnError(result.message, errorMessage);
        }
        return { success: false, message: result.message };
      }

      useTaskStore.getState().updateTask(task.id, { [field]: value });
      onFieldUpdated?.(field, value);

      if (showToast && successMessage) {
        toast.success(successMessage);
      }

      return { success: true };
    } catch (error) {
      if (showToast) {
        handleOnError(error, errorMessage);
      }
      return { success: false, message: errorMessage };
    } finally {
      setIsUpdating(false);
      setIsLoading("task", "updating", false, task.id);
    }
  };

  return {
    updateField,
    isUpdating,
  };
}
