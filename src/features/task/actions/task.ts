"use server";

/* eslint-disable @clerk/next/require-auth-protection -- Workspace actions validate access through requireWorkspaceAccess(); account-only reads retain requireAuth(). */

import {
  taskSchema,
  taskPageSchema,
  boardTasksFilterSchema,
  taskSearchSchema,
  taskPositionSchema,
  type TaskSchema,
} from "@/features/task/schemas/task";
import {
  ServerActionResult,
  type ClientTask,
  type FilteredBoardColumnTasks,
  type TaskPage,
  type TaskSearchPage,
} from "@/lib/types";
import {
  createTask,
  updateTask,
  deleteTask,
  updateTaskPosition,
} from "@/features/task/dal/task-mutations";
import {
  getColumnTasksPage,
  getBoardFilteredTasks,
  getBoardTasksPage,
  getTaskForRename,
} from "@/features/task/dal/task-queries";
import handlePrismaError from "@/lib/server/prisma-error-handler";
import {
  revalidateUserBoard,
  revalidateUserBoards,
} from "@/lib/cache/revalidate";
import { TASKS_PAGE_SIZE } from "@/lib/constants";
import { withActionGuard } from "@/lib/server/action-guard";
import { entityIdSchema } from "@/lib/validation";

export const createTaskAction = withActionGuard(
  "write",
  async (owner, formData: FormData): Promise<ServerActionResult<ClientTask>> => {
  const rawTags = formData.getAll("tags").filter(Boolean);
  const data = {
    ...Object.fromEntries(formData.entries()),
    ...(rawTags.length > 0 ? { tags: rawTags } : { tags: [] }),
  };
  const validatedData = taskSchema.safeParse(data);

  if (!validatedData.success) {
    return {
      success: false,
      message: "Invalid input",
      fields: validatedData.data,
    };
  }

  const {
    columnId,
    title,
    description,
    priority = "medium",
    tags = [],
  } = validatedData.data;

  const result = await createTask(
    owner.ownerId,
    columnId,
    title,
    description,
    priority,
    tags,
  );

  if (!result.success || !result.data) {
    return {
      success: false,
      message: "Failed to create a task.",
    };
  }

  revalidateUserBoards(owner.ownerId);
  revalidateUserBoard(owner.ownerId, result.data.boardId);

  return {
    success: true,
    message: `Task was added successfully.`,
    fields: {
      id: result.data.id,
      title,
      description: description ?? "",
      priority,
      order: result.data.order,
      tags: result.data.tags,
      createdAt: result.data.createdAt.toISOString(),
      columnId: result.data.columnId,
      columnEnteredAt: result.data.columnEnteredAt.toISOString(),
    },
  };
  },
);

export const updateTaskAction = withActionGuard(
  "write",
  async (
    owner,
    formData: FormData,
  ): Promise<
    ServerActionResult<
      TaskSchema & { order?: string; columnEnteredAt?: string }
    >
  > => {
  const rawTags = formData.getAll("tags").filter(Boolean);
  const data = {
    ...Object.fromEntries(formData.entries()),
    tags: rawTags,
  };
  const validatedData = taskSchema.safeParse(data);
  const rawTaskId = formData.get("taskId");
  const validatedTaskId = entityIdSchema.safeParse(rawTaskId);

  if (!validatedData.success || !validatedTaskId.success) {
    return {
      success: false,
      message: "Invalid input",
      fields: validatedData.data,
    };
  }

  const { columnId, title, description, priority, tags = [] } = validatedData.data;
  const taskId = validatedTaskId.data;

  const existingTask = await getTaskForRename(owner.ownerId, taskId);

  if (!existingTask.success || !existingTask.data) {
    return { success: false, message: "Task not found." };
  }

  const normalizeText = (val: string | null | undefined) =>
    (val ?? "").replace(/\r\n/g, "\n").trim();

  const titleChanged = existingTask.data.title.trim() !== title.trim();
  const descriptionChanged =
    normalizeText(existingTask.data.description) !== normalizeText(description);
  const priorityChanged = existingTask.data.priority !== priority;
  const columnChanged = existingTask.data.columnId !== columnId;
  const tagsChanged =
    JSON.stringify(existingTask.data.tags.slice().sort()) !==
    JSON.stringify(tags.slice().sort());

  if (
    !titleChanged &&
    !descriptionChanged &&
    !priorityChanged &&
    !columnChanged &&
    !tagsChanged
  ) {
    return {
      success: false,
      message:
        "No changes detected. Please update something before submitting.",
      fields: validatedData.data,
    };
  }

  const taskUpdates = {
    ...(titleChanged && { title }),
    ...(descriptionChanged && { description: description ?? "" }),
    ...(priorityChanged && { priority }),
    ...(tagsChanged && { tags }),
  };

  const updatedTask = columnChanged
    ? await updateTaskPosition(
        owner.ownerId,
        taskId,
        columnId,
        null,
        null,
        taskUpdates,
      )
    : await updateTask(owner.ownerId, taskId, taskUpdates);

  if (!updatedTask.success || !updatedTask.data) {
    return { success: false, message: "Failed to update the task." };
  }

  revalidateUserBoards(owner.ownerId);
  revalidateUserBoard(owner.ownerId, updatedTask.data.boardId);

  return {
    success: true,
    message: "Task updated successfully.",
    fields: {
      columnId,
      title,
      description: description ?? "",
      priority,
      tags,
      ...(columnChanged && {
        order: updatedTask.data.order,
        columnEnteredAt: updatedTask.data.columnEnteredAt.toISOString(),
      }),
    },
  };
  },
);

export const deleteTaskAction = withActionGuard(
  "write",
  async (owner, taskId: string): Promise<ServerActionResult<TaskSchema>> => {
  const validatedTaskId = entityIdSchema.safeParse(taskId);
  if (!validatedTaskId.success) {
    return { success: false, message: "Invalid Task ID." };
  }

  const result = await deleteTask(owner.ownerId, validatedTaskId.data);

  if (!result.success || !result.data) {
    return {
      success: false,
      message: "Failed to delete the task.",
    };
  }

  revalidateUserBoards(owner.ownerId);
  revalidateUserBoard(owner.ownerId, result.data.boardId);

  return {
    success: true,
    message: "Task was deleted successfully.",
  };
  },
);

async function loadTasksPage(
  ownerId: string,
  boardId: string | null,
  query: string,
  cursor: string | null = null,
  limit = 20,
): Promise<ServerActionResult<TaskSearchPage>> {
  const validated = taskSearchSchema.safeParse({
    boardId,
    query,
    cursor,
    limit,
  });
  if (!validated.success) {
    return { success: false, message: "Invalid search parameters." };
  }

  const result = await getBoardTasksPage(
    ownerId,
    validated.data.boardId,
    validated.data.query,
    validated.data.cursor,
    validated.data.limit,
  );

  if (!result.success || !result.data) {
    return { success: false, message: "Failed to load tasks." };
  }

  return { success: true, message: "", fields: result.data };
}

export const getBoardTasksPageAction = withActionGuard(
  "read",
  async (
    owner,
    boardId: string,
    query: string,
    cursor: string | null = null,
    limit: number = TASKS_PAGE_SIZE,
  ): Promise<ServerActionResult<TaskSearchPage>> => {
    return loadTasksPage(owner.ownerId, boardId, query, cursor, limit);
  },
);

export const getWorkspaceTasksPageAction = withActionGuard(
  "read",
  async (
    owner,
    query: string,
    cursor: string | null = null,
    limit: number = TASKS_PAGE_SIZE,
  ): Promise<ServerActionResult<TaskSearchPage>> => {
    return loadTasksPage(owner.ownerId, null, query, cursor, limit);
  },
);

export const getColumnTasksPageAction = withActionGuard(
  "read",
  async (
    owner,
    columnId: string,
    cursor: string | null = null,
    limit: number = TASKS_PAGE_SIZE,
    priorities: ("low" | "medium" | "high")[] = [],
    tags: string[] = [],
  ): Promise<ServerActionResult<TaskPage>> => {
  const validated = taskPageSchema.safeParse({
    columnId,
    cursor,
    limit,
    priorities,
    tags,
  });
  if (!validated.success) {
    return { success: false, message: "Invalid pagination parameters." };
  }

  const {
    columnId: validatedColumnId,
    cursor: validatedCursor,
    limit: validatedLimit,
    priorities: validatedPriorities,
    tags: validatedTags,
  } = validated.data;

  const result = await getColumnTasksPage(
    owner.ownerId,
    validatedColumnId,
    validatedCursor,
    validatedLimit,
    validatedPriorities,
    validatedTags,
  );

  if (!result.success || !result.data) {
    return { success: false, message: "Failed to load tasks." };
  }

  return { success: true, message: "", fields: result.data };
  },
);

export const getFilteredBoardTasksAction = withActionGuard(
  "read",
  async (
    owner,
    boardId: string,
    priorities: ("low" | "medium" | "high")[] = [],
    tags: string[] = [],
    columnId?: string,
  ): Promise<ServerActionResult<FilteredBoardColumnTasks[]>> => {
  const validated = boardTasksFilterSchema.safeParse({
    boardId,
    columnId,
    priorities,
    tags,
  });
  if (!validated.success) {
    return { success: false, message: "Invalid filter parameters." };
  }

  const {
    boardId: targetBoardId,
    columnId: targetColumnId,
    priorities: targetPriorities,
    tags: targetTags,
  } = validated.data;

  const result = await getBoardFilteredTasks(
    owner.ownerId,
    targetBoardId,
    targetPriorities,
    targetTags,
    targetColumnId,
  );

  if (!result.success || !result.data) {
    return { success: false, message: "Failed to load board tasks." };
  }

  return { success: true, message: "", fields: result.data };
  },
);

export const updateTaskPositionAction = withActionGuard(
  "write",
  async (
    owner,
    taskId: string,
    newColumnId: string,
    previousTaskId: string | null,
    nextTaskId: string | null,
  ): Promise<
    ServerActionResult<{
      columnId: string;
      order: string;
      columnEnteredAt: string;
    }>
  > => {
  const validatedData = taskPositionSchema.safeParse({
    taskId,
    newColumnId,
    previousTaskId,
    nextTaskId,
  });

  if (!validatedData.success) {
    return { success: false, message: "Invalid parameters provided." };
  }

  try {
    const result = await updateTaskPosition(
      owner.ownerId,
      validatedData.data.taskId,
      validatedData.data.newColumnId,
      validatedData.data.previousTaskId,
      validatedData.data.nextTaskId,
    );

    if (!result.success || !result.data) {
      return { success: false, message: "Failed to move task." };
    }

    if (result.data.movedBetweenColumns) {
      revalidateUserBoards(owner.ownerId);
    }
    revalidateUserBoard(owner.ownerId, result.data.boardId);

    return {
      success: true,
      message: "Task moved successfully.",
      fields: {
        columnId: result.data.columnId,
        order: result.data.order,
        columnEnteredAt: result.data.columnEnteredAt.toISOString(),
      },
    };
  } catch (error) {
    return { success: false, message: handlePrismaError(error) };
  }
  },
);

