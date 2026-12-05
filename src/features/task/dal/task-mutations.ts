import "server-only";

import { withOwnerId } from "@/lib/auth/wrappers";
import db from "@/lib/db";
import { Prisma, Task, type Priority } from "@prisma/client";
import { generateKeyBetween } from "fractional-indexing";

const TASK_CREATE_MAX_ATTEMPTS = 3;

export type EditableTaskData = Partial<
  Pick<Task, "title" | "description" | "priority" | "tags">
>;

const isTaskOrderConflict = (error: unknown) => {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== "P2002"
  ) {
    return false;
  }

  const target = error.meta?.target;
  if (Array.isArray(target)) {
    return target.includes("columnId") && target.includes("order");
  }

  return (
    typeof target === "string" &&
    (target.includes("Task_columnId_order_key") ||
      (target.includes("columnId") && target.includes("order")))
  );
};

export const createTask = withOwnerId(
  async (
    userId: string,
    columnId: string,
    title: string,
    description?: string,
    priority?: Priority,
    tags?: string[],
  ): Promise<(Task & { boardId: string }) | null> => {
    const column = await db.column.findFirst({
      where: { id: columnId, board: { userId } },
      select: { id: true, boardId: true },
    });
    if (!column) return null;

    for (
      let attempt = 1;
      attempt <= TASK_CREATE_MAX_ATTEMPTS;
      attempt += 1
    ) {
      const highestOrderTask = await db.task.findFirst({
        where: { columnId },
        orderBy: { order: "desc" },
        select: { order: true },
      });

      const newOrder = generateKeyBetween(
        highestOrderTask?.order ?? null,
        null,
      );

      try {
        const task = await db.task.create({
          data: {
            title,
            description,
            priority,
            tags: tags ?? [],
            columnId,
            order: newOrder,
          },
        });
        return { ...task, boardId: column.boardId };
      } catch (error) {
        if (!isTaskOrderConflict(error) || attempt === TASK_CREATE_MAX_ATTEMPTS) {
          throw error;
        }
      }
    }

    throw new Error("Task creation failed.");
  },
);

export const updateTask = withOwnerId(
  async (
    userId: string,
    taskId: string,
    data: EditableTaskData,
  ): Promise<(Task & { boardId: string }) | null> => {
    try {
      const task = await db.task.update({
        where: { id: taskId, column: { board: { userId } } },
        data,
        include: { column: { select: { boardId: true } } },
      });
      const { column, ...taskFields } = task;
      return { ...taskFields, boardId: column.boardId };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return null;
      }
      throw error;
    }
  },
);

export const deleteTask = withOwnerId(async (userId: string, taskId: string) => {
  const existing = await db.task.findFirst({
    where: { id: taskId, column: { board: { userId } } },
    select: { column: { select: { boardId: true } } },
  });
  if (!existing) return null;

  const result = await db.task.deleteMany({
    where: { id: taskId, column: { board: { userId } } },
  });
  if (result.count === 0) return null;
  return { id: taskId, boardId: existing.column.boardId };
});

export const updateTaskPosition = withOwnerId(
  async (
    userId: string,
    taskId: string,
    newColumnId: string,
    previousTaskId: string | null,
    nextTaskId: string | null,
    taskData: EditableTaskData = {},
  ): Promise<
    Pick<Task, "columnId" | "order" | "columnEnteredAt"> & {
      movedBetweenColumns: boolean;
      boardId: string;
    }
  > => {
    if (previousTaskId === taskId || nextTaskId === taskId) {
      throw new Error("Invalid task position.");
    }

    return db.$transaction(async (tx) => {
      const [sourceTask, targetColumn] = await Promise.all([
        tx.task.findFirst({
          where: { id: taskId, column: { board: { userId } } },
          select: {
            columnId: true,
            order: true,
            column: { select: { boardId: true } },
          },
        }),
        tx.column.findUnique({
          where: { id: newColumnId },
          select: { boardId: true, board: { select: { userId: true } } },
        }),
      ]);

      if (
        !sourceTask ||
        !targetColumn ||
        targetColumn.board.userId !== userId ||
        sourceTask.column.boardId !== targetColumn.boardId
      ) {
        throw new Error("Target column not found.");
      }

      const anchorIds = [previousTaskId, nextTaskId].filter(
        (id): id is string => Boolean(id),
      );
      const anchors = await tx.task.findMany({
        where: { id: { in: anchorIds }, columnId: newColumnId },
        select: { id: true, order: true },
      });
      const anchorOrders = new Map(
        anchors.map((task) => [task.id, task.order]),
      );

      if (
        (previousTaskId && !anchorOrders.has(previousTaskId)) ||
        (nextTaskId && !anchorOrders.has(nextTaskId))
      ) {
        throw new Error("Task position is out of date. Please try again.");
      }

      let previousOrder = previousTaskId
        ? anchorOrders.get(previousTaskId)!
        : null;
      const nextOrder = nextTaskId ? anchorOrders.get(nextTaskId)! : null;

      if (!previousTaskId && !nextTaskId) {
        const lastTask = await tx.task.findFirst({
          where: { columnId: newColumnId, id: { not: taskId } },
          orderBy: { order: "desc" },
          select: { order: true },
        });
        previousOrder = lastTask?.order ?? null;
      }

      const followingTask =
        previousOrder && !nextOrder
          ? await tx.task.findFirst({
              where: {
                columnId: newColumnId,
                id: { not: taskId },
                order: { gt: previousOrder },
              },
              orderBy: { order: "asc" },
              select: { order: true },
            })
          : null;
      const resolvedNextOrder = nextOrder ?? followingTask?.order ?? null;

      if (
        previousOrder &&
        resolvedNextOrder &&
        previousOrder >= resolvedNextOrder
      ) {
        throw new Error("Invalid task position.");
      }

      const order = generateKeyBetween(previousOrder, resolvedNextOrder);

      const updateResult = await tx.task.updateMany({
        where: {
          id: taskId,
          columnId: sourceTask.columnId,
          order: sourceTask.order,
        },
        data: {
          columnId: newColumnId,
          order,
          ...taskData,
          ...(sourceTask.columnId !== newColumnId && {
            columnEnteredAt: new Date(),
          }),
        },
      });

      if (updateResult.count !== 1) {
        throw new Error("Task position is out of date. Please try again.");
      }

      const updatedTask = await tx.task.findUnique({
        where: { id: taskId },
        select: {
          columnId: true,
          order: true,
          columnEnteredAt: true,
        },
      });

      if (!updatedTask) {
        throw new Error("Task position is out of date. Please try again.");
      }

      return {
        ...updatedTask,
        movedBetweenColumns: sourceTask.columnId !== newColumnId,
        boardId: targetColumn.boardId,
      };
    });
  },
);
