import "server-only";

import { cache } from "react";
import db from "@/lib/db";
import { cacheLife, cacheTag } from "next/cache";
import { Board, type Column, type Priority, Prisma } from "@prisma/client";
import { withOwnerId } from "@/lib/auth/wrappers";
import type { ColumnStatus } from "@/features/column/schemas/column";
import type { BoardWithStats } from "@/features/board/types";
import { generateKeyBetween } from "fractional-indexing";
import {
  BOARDS_LIST_LIMIT,
  BOARDS_PAGE_SIZE,
  DASHBOARD_BOARDS_LIMIT,
  TASKS_PAGE_SIZE,
  TERMINAL_COLUMN_STATUSES,
  type BoardTag,
} from "@/lib/constants";
import { userBoardIdTag, userBoardsTag } from "@/lib/cache/tags";
const SAMPLE_TASKS: {
  title: string;
  description: string;
  priority: Priority;
}[] = [
  {
    title: "Move me to another column",
    description: "Drag this card to try it out.",
    priority: "low",
  },
  {
    title: "Create your first task",
    description: "Use + Add task to add something you're working on.",
    priority: "medium",
  },
  {
    title: "Open me to see the details",
    description: "Click this task to view and edit its details.",
    priority: "high",
  },
  {
    title: "You're all set!",
    description:
      "Make this board yours — add, move, and organize tasks however you like.",
    priority: "low",
  },
];

const seedSampleTasks = async (
  tx: Prisma.TransactionClient,
  columns: Column[],
) => {
  const orderedColumns = [...columns].sort((a, b) => a.order - b.order);
  const lastOrderByColumn = new Map<string, string>();

  const data = SAMPLE_TASKS.map((task, index) => {
    const column =
      orderedColumns[
        Math.floor((index * orderedColumns.length) / SAMPLE_TASKS.length)
      ];
    const order = generateKeyBetween(
      lastOrderByColumn.get(column.id) ?? null,
      null,
    );
    lastOrderByColumn.set(column.id, order);

    return {
      title: task.title,
      description: task.description,
      priority: task.priority,
      columnId: column.id,
      order,
    };
  });

  await tx.task.createMany({ data });
};

const createBoard = withOwnerId(
  async (
    userId: string,
    requestId: string,
    title: string,
    description?: string | null,
    columnsStatus?: ColumnStatus[],
    tags: BoardTag[] = [],
  ): Promise<Board & { columns: Column[] }> => {
    // Reuse the board ID on retries.
    const boardId = `board_${requestId}`;
    const [existing, user] = await Promise.all([
      db.board.findUnique({
        where: { id: boardId, userId },
        include: { columns: { orderBy: { order: "asc" } } },
      }),
      db.user.findUnique({
        where: { id: userId },
        select: { hasCreatedBoardOnce: true },
      }),
    ]);
    if (existing) {
      return existing;
    }

    const hasCreatedBoardOnce = user?.hasCreatedBoardOnce ?? false;

    return db.$transaction(async (tx) => {
      const saved = await tx.board.findUnique({
        where: { id: boardId, userId },
        include: { columns: { orderBy: { order: "asc" } } },
      });
      if (saved) return saved;

      const minOrderResult = await tx.board.aggregate({
        where: { userId },
        _min: { order: true },
      });
      const isFirstBoard =
        !hasCreatedBoardOnce && minOrderResult._min.order === null;
      const board = await tx.board.create({
        data: {
          id: boardId,
          title,
          description,
          tags,
          userId,
          lastVisitedAt: new Date(),
          order: (minOrderResult._min.order ?? 0) - 1,
          columns: columnsStatus?.length
            ? {
                create: columnsStatus.map((status, order) => ({
                  status,
                  order,
                })),
              }
            : undefined,
        },
        include: { columns: { orderBy: { order: "asc" } } },
      });

      if (isFirstBoard && board.columns.length) {
        await seedSampleTasks(tx, board.columns);
      }
      if (isFirstBoard) {
        await tx.user.update({
          where: { id: userId },
          data: { hasCreatedBoardOnce: true },
        });
      }
      return board;
    });
  },
);

const updateBoard = withOwnerId(
  async (
    userId: string,
    boardId: string,
    data: Partial<Omit<Board, "id" | "userId" | "order">>,
  ) => {
    try {
      return await db.board.update({
        where: { id: boardId, userId },
        data,
      });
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

const markBoardAsVisited = async (userId: string, boardId: string) => {
  const result = await db.board.updateMany({
    where: { id: boardId, userId },
    data: { lastVisitedAt: new Date() },
  });

  if (result.count === 0) return null;

  return { id: boardId };
};


const deleteBoard = withOwnerId(async (userId: string, boardId: string) => {
  const result = await db.board.deleteMany({
    where: { id: boardId, userId },
  });
  if (result.count === 0) return null;
  return { id: boardId };
});

const getBoardForRename = withOwnerId(
  async (userId: string, boardId: string) => {
    return db.board.findFirst({
      where: { id: boardId, userId },
      select: { title: true, description: true, tags: true },
    });
  },
);

const boardDetailSelect = {
  id: true,
  createdAt: true,
  title: true,
  description: true,
  tags: true,
  columns: {
    orderBy: { order: "asc" },
    select: {
      id: true,
      status: true,
      order: true,
      _count: { select: { tasks: true } },
      tasks: {
        orderBy: [{ order: "asc" }, { id: "asc" }],
        take: TASKS_PAGE_SIZE + 1,
        select: {
          id: true,
          createdAt: true,
          title: true,
          order: true,
          priority: true,
          description: true,
          tags: true,
          columnId: true,
          columnEnteredAt: true,
        },
      },
    },
  },
} satisfies Prisma.BoardSelect;

type BoardDetail = Prisma.BoardGetPayload<{ select: typeof boardDetailSelect }>;

const toBoardDetail = (board: BoardDetail) => ({
  ...board,
  columns: board.columns.map((column) => {
    const hasMore = column.tasks.length > TASKS_PAGE_SIZE;
    const page = hasMore
      ? column.tasks.slice(0, TASKS_PAGE_SIZE)
      : column.tasks;

    return {
      id: column.id,
      status: column.status,
      order: column.order,
      totalCount: column._count.tasks,
      nextCursor: hasMore ? (page.at(-1)?.order ?? null) : null,
      tasks: page.map((task) => ({
        ...task,
        createdAt: task.createdAt.toISOString(),
        columnEnteredAt: task.columnEnteredAt.toISOString(),
      })),
    };
  }),
});

async function fetchBoardById(userId: string, boardId: string) {
  "use cache";
  cacheTag(userBoardIdTag(userId, boardId));

  const board = await db.board.findUnique({
    where: { id: boardId, userId },
    select: boardDetailSelect,
  });

  return board ? toBoardDetail(board) : null;
}

export const getBoardByIdForUser = cache(
  async (userId: string, boardId: string) => fetchBoardById(userId, boardId),
);

export {
  createBoard,
  markBoardAsVisited,
  updateBoard,
  deleteBoard,
  getBoardForRename,
};


const boardWithStatsSelect = {
  lastVisitedAt: true,
  id: true,
  createdAt: true,
  title: true,
  description: true,
  tags: true,
  _count: { select: { columns: true } },
  columns: {
    select: {
      status: true,
      _count: { select: { tasks: true } },
    },
  },
} satisfies Prisma.BoardSelect;

type BoardRowWithStats = Prisma.BoardGetPayload<{
  select: typeof boardWithStatsSelect;
}>;

const toBoardWithStats = (board: BoardRowWithStats): BoardWithStats => ({
  lastVisitedAt: board.lastVisitedAt,
  id: board.id,
  createdAt: board.createdAt,
  title: board.title,
  description: board.description,
  tags: board.tags,
  _count: {
    columns: board._count.columns,
    openTasks: board.columns.reduce(
      (sum, col) =>
        TERMINAL_COLUMN_STATUSES.includes(col.status)
          ? sum
          : sum + col._count.tasks,
      0,
    ),
  },
});

async function fetchUserBoards(userId: string) {
  "use cache";
  cacheTag(userBoardsTag(userId));

  const [boards, totalCount] = await Promise.all([
    db.board.findMany({
      where: { userId },
      orderBy: { order: "asc" },
      select: {
        id: true,
        createdAt: true,
        title: true,
        description: true,
        tags: true,
      },
      take: BOARDS_LIST_LIMIT,
    }),
    db.board.count({ where: { userId } }),
  ]);

  return { boards, totalCount };
}

export const getAllUserBoardsForUser = cache(async (userId: string) => {
  return fetchUserBoards(userId);
});

async function fetchDashboardStats(userId: string) {
  "use cache";
  cacheTag(userBoardsTag(userId));

  const totalBoards = await db.board.count({ where: { userId } });

  return { totalBoards };
}

export const getDashboardStatsForUser = cache(async (userId: string) =>
  fetchDashboardStats(userId),
);

async function fetchUserBoardsWithStats(
  userId: string,
): Promise<{ boards: BoardWithStats[]; renderedAt: number }> {
  "use cache";
  cacheTag(userBoardsTag(userId));
  cacheLife({ revalidate: 60 });

  const boards = await db.board.findMany({
    where: { userId },
    orderBy: { order: "asc" },
    select: boardWithStatsSelect,
    take: DASHBOARD_BOARDS_LIMIT,
  });

  return {
    boards: boards.map(toBoardWithStats),
    renderedAt: Date.now(),
  };
}

export const getUserBoardsWithStatsForUser = cache(async (userId: string) =>
  fetchUserBoardsWithStats(userId),
);

async function fetchUserBoardsPage(userId: string, page: number) {
  "use cache";
  cacheTag(userBoardsTag(userId));

  const [boards, totalCount] = await Promise.all([
    db.board.findMany({
      where: { userId },
      orderBy: { order: "asc" },
      select: boardWithStatsSelect,
      skip: (page - 1) * BOARDS_PAGE_SIZE,
      take: BOARDS_PAGE_SIZE,
    }),
    db.board.count({ where: { userId } }),
  ]);

  return { boards: boards.map(toBoardWithStats), totalCount };
}

export const getUserBoardsPageForUser = async (
  userId: string,
  page: number,
  query = "",
): Promise<{ boards: BoardWithStats[]; totalCount: number }> => {
  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    const where: Prisma.BoardWhereInput = {
      userId,
      OR: [
        { title: { contains: normalizedQuery, mode: "insensitive" } },
        { description: { contains: normalizedQuery, mode: "insensitive" } },
      ],
    };
    const [boards, totalCount] = await Promise.all([
      db.board.findMany({
        where,
        orderBy: { order: "asc" },
        select: boardWithStatsSelect,
        skip: (page - 1) * BOARDS_PAGE_SIZE,
        take: BOARDS_PAGE_SIZE,
      }),
      db.board.count({ where }),
    ]);

    return { boards: boards.map(toBoardWithStats), totalCount };
  }

  return fetchUserBoardsPage(userId, page);
};

export const getUserBoardsPage = withOwnerId(getUserBoardsPageForUser);
