"use client";

import { useCallback, useState } from "react";
import type { ClientTask } from "@/lib/types";
import { useTaskFieldUpdate } from "./use-task-field-update";

interface UseTaskInlineDescriptionProps {
  task: ClientTask;
  columnId?: string | null;
  onDescriptionUpdated?: (description: string) => void;
}

export function useTaskInlineDescription({
  task,
  columnId,
  onDescriptionUpdated,
}: UseTaskInlineDescriptionProps) {
  const [prevTask, setPrevTask] = useState({
    id: task.id,
    description: task.description,
  });

  const hasDescription = Boolean(task.description?.trim());
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(task.description ?? "");

  const { updateField, isUpdating: isSaving } = useTaskFieldUpdate({
    task,
    columnId,
    onFieldUpdated: (_field, value) =>
      onDescriptionUpdated?.((value as string) ?? ""),
  });

  if (
    prevTask.id !== task.id ||
    prevTask.description !== task.description
  ) {
    const taskChanged = prevTask.id !== task.id;
    setPrevTask({ id: task.id, description: task.description });
    setValue(task.description ?? "");
    if (taskChanged) {
      setIsEditing(false);
    }
  }

  const startEditing = useCallback(() => setIsEditing(true), []);
  const cancelEditing = useCallback(() => {
    setValue(task.description ?? "");
    setIsEditing(false);
  }, [task.description]);

  const hasChanges = value.trim() !== (task.description ?? "").trim();

  const save = async () => {
    const trimmed = value.trim();
    if (trimmed === (task.description ?? "").trim()) {
      setIsEditing(false);
      return;
    }

    const result = await updateField("description", trimmed, {
      errorMessage: "Failed to update description",
    });

    if (result.success) {
      setIsEditing(false);
    }
  };

  return {
    isEditing,
    value,
    isSaving,
    hasDescription,
    hasChanges,
    setValue,
    setIsEditing,
    startEditing,
    cancelEditing,
    save,
  };
}
