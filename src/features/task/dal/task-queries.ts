import "server-only";

import { withOwnerId } from "@/lib/auth/wrappers";
import db from "@/lib/db";
import { Prisma, type Priority } from "@prisma/client";
import type {
  FilteredBoardColumnTasks,
  TaskPage,
  TaskSearchPage,
} from "@/lib/types";
import { TASKS_PAGE_SIZE } from "@/lib/constants";

export const getTaskForRename = withOwnerId(
  async (userId: string, taskId: string) => {
    return db.task.findFirst({
      where: { id: taskId, column: { board: { userId } } },
      select: {
        title: true,
        description: true,
        priority: true,
        tags: true,
        columnId: true,
      },
    });
  },
);

export const getTaskDetails = withOwnerId(
  async (userId: string, taskId: string) => {
    const task = await db.task.findFirst({
      where: { id: taskId, column: { board: { userId } } },
      select: {
        id: true,
        createdAt: true,
        title: true,
        description: true,
        priority: true,
        order: true,
        tags: true,
        columnId: true,
        columnEnteredAt: true,
        column: { select: { boardId: true } },
      },
    });

    if (!task) return null;

    return {
      id: task.id,
      createdAt: task.createdAt.toISOString(),
      title: task.title,
      description: task.description,
      priority: task.priority,
      order: task.order,
      tags: task.tags,
      columnId: task.columnId,
      columnEnteredAt: task.columnEnteredAt.toISOString(),
      boardId: task.column.boardId,
    };
  },
);

const fetchTasksPage = async (
  userId: string,
  boardId: string | null,
  query: string,
  cursor: string | null,
  limit: number,
): Promise<TaskSearchPage> => {
  const normalizedQuery = query.trim();
  const tasks = await db.task.findMany({
    where: {
      column: {
        board: {
          userId,
          ...(boardId && { id: boardId }),
        },
      },
      ...(normalizedQuery && {
        OR: [
          { title: { contains: normalizedQuery, mode: "insensitive" } },
          {
            description: {
              contains: normalizedQuery,
              mode: "insensitive",
            },
          },
        ],
      }),
    },
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    take: limit + 1,
    select: {
      id: true,
      createdAt: true,
      title: true,
      description: true,
      priority: true,
      order: true,
      tags: true,
      columnId: true,
      columnEnteredAt: true,
      column: {
        select: {
          status: true,
          board: { select: { id: true, title: true } },
        },
      },
    },
    orderBy: [{ column: { order: "asc" } }, { order: "asc" }, { id: "asc" }],
  });

  const hasMore = tasks.length > limit;
  const page = hasMore ? tasks.slice(0, limit) : tasks;

  return {
    items: page.map((task) => ({
      ...task,
      board: task.column.board,
      column: { status: task.column.status },
      columnEnteredAt: task.columnEnteredAt.toISOString(),
      createdAt: task.createdAt.toISOString(),
    })),
    nextCursor: hasMore ? (page.at(-1)?.id ?? null) : null,
  };
};

export const getBoardTasksPage = withOwnerId(fetchTasksPage);

export const getColumnTasksPage = withOwnerId(
  async (
    userId: string,
    columnId: string,
    cursor: string | null,
    limit: number,
    priorities?: Priority[],
    tags?: string[],
  ): Promise<TaskPage> => {
    const where = {
      columnId,
      column: { board: { userId } },
      ...(priorities && priorities.length > 0 && {
        priority: { in: priorities },
      }),
      ...(tags && tags.length > 0 && { tags: { hasSome: tags } }),
    } satisfies Prisma.TaskWhereInput;
    const [tasks, totalCount] = await Promise.all([
      db.task.findMany({
        where: {
          ...where,
          ...(cursor && { order: { gt: cursor } }),
        },
        take: limit + 1,
        orderBy: [{ order: "asc" }, { id: "asc" }],
        select: {
          id: true,
          createdAt: true,
          title: true,
          description: true,
          priority: true,
          order: true,
          tags: true,
          columnId: true,
          columnEnteredAt: true,
        },
      }),
      db.task.count({ where }),
    ]);

    const hasMore = tasks.length > limit;
    const page = hasMore ? tasks.slice(0, limit) : tasks;

    return {
      items: page.map((task) => ({
        ...task,
        createdAt: task.createdAt.toISOString(),
        columnEnteredAt: task.columnEnteredAt.toISOString(),
      })),
      nextCursor: hasMore ? (page.at(-1)?.order ?? null) : null,
      totalCount,
    };
  },
);

export const getBoardFilteredTasks = withOwnerId(
  async (
    userId: string,
    boardId: string,
    priorities?: Priority[],
    tags?: string[],
    columnId?: string,
  ): Promise<FilteredBoardColumnTasks[]> => {
    const taskWhere: Prisma.TaskWhereInput = {
      ...(priorities && priorities.length > 0 && {
        priority: { in: priorities },
      }),
      ...(tags && tags.length > 0 && { tags: { hasSome: tags } }),
    };

    const board = await db.board.findFirst({
      where: { id: boardId, userId },
      select: {
        columns: {
          where: columnId ? { id: columnId } : undefined,
          orderBy: { order: "asc" },
          select: {
            id: true,
            _count: {
              select: {
                tasks: {
                  where: taskWhere,
                },
              },
            },
            tasks: {
              where: taskWhere,
              take: TASKS_PAGE_SIZE + 1,
              orderBy: [{ order: "asc" }, { id: "asc" }],
              select: {
                id: true,
                createdAt: true,
                title: true,
                description: true,
                priority: true,
                order: true,
                tags: true,
                columnId: true,
                columnEnteredAt: true,
              },
            },
          },
        },
      },
    });

    if (!board) return [];

    return board.columns.map((column) => {
      const hasMore = column.tasks.length > TASKS_PAGE_SIZE;
      const page = hasMore
        ? column.tasks.slice(0, TASKS_PAGE_SIZE)
        : column.tasks;

      return {
        columnId: column.id,
        tasks: page.map((task) => ({
          ...task,
          createdAt: task.createdAt.toISOString(),
          columnEnteredAt: task.columnEnteredAt.toISOString(),
        })),
        nextCursor: hasMore ? (page.at(-1)?.order ?? null) : null,
        totalCount: column._count.tasks,
      };
    });
  },
);
