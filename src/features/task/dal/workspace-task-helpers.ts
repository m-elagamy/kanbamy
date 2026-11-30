import { Prisma, type Priority } from "@prisma/client";
import type { TasksFilter, TasksSort } from "@/lib/types";
import { TERMINAL_COLUMN_STATUSES } from "@/lib/constants";

export const workspaceTaskSelect = {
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
} satisfies Prisma.TaskSelect;

export type WorkspaceTaskRow = Prisma.TaskGetPayload<{
  select: typeof workspaceTaskSelect;
}>;

export type WorkspaceTaskCountSummary = {
  counts: Record<TasksFilter, number>;
  attentionGroupCounts: [number, number, number];
};

export type AttentionGroup =
  | "high-priority-stale"
  | "high-priority"
  | "stale";

export const attentionGroups: AttentionGroup[] = [
  "high-priority-stale",
  "high-priority",
  "stale",
];

export const toWorkspaceTask = <
  T extends {
    createdAt: Date;
    columnEnteredAt: Date;
    priority: Priority;
    column: {
      status: string;
      board: { id: string; title: string };
    };
  },
>(
  task: T,
  staleBoundary: Date,
) => ({
  ...task,
  board: task.column.board,
  column: { status: task.column.status },
  createdAt: task.createdAt.toISOString(),
  columnEnteredAt: task.columnEnteredAt.toISOString(),
  attentionReason: (() => {
    const isStale = task.columnEnteredAt <= staleBoundary;
    const isHighPriority = task.priority === "high";

    if (isStale && isHighPriority) return "high-priority-stale" as const;
    if (isStale) return "stale" as const;
    if (isHighPriority) return "high-priority" as const;
    return null;
  })(),
});

export const getAttentionGroupWhere = (
  group: AttentionGroup,
  userId: string,
  searchWhere: Prisma.TaskWhereInput,
  staleBoundary: Date,
): Prisma.TaskWhereInput => {
  const groupWhere: Prisma.TaskWhereInput =
    group === "high-priority-stale"
      ? { priority: "high", columnEnteredAt: { lte: staleBoundary } }
      : group === "high-priority"
        ? { priority: "high", columnEnteredAt: { gt: staleBoundary } }
        : { priority: { not: "high" }, columnEnteredAt: { lte: staleBoundary } };

  return {
    AND: [
      { column: { board: { userId } } },
      { column: { status: { notIn: TERMINAL_COLUMN_STATUSES } } },
      searchWhere,
      groupWhere,
    ],
  };
};

export const buildTaskSearchWhere = (query: string): Prisma.TaskWhereInput => {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return {};

  return {
    OR: [
      { title: { contains: normalizedQuery, mode: "insensitive" } },
      { description: { contains: normalizedQuery, mode: "insensitive" } },
    ],
  };
};

export const getOverviewFilterWhere = (
  filter: TasksFilter,
  staleBoundary: Date,
): Prisma.TaskWhereInput => {
  const activeColumn = { status: { notIn: TERMINAL_COLUMN_STATUSES } };

  if (filter === "open") return { column: activeColumn };
  if (filter === "attention") {
    return {
      OR: [{ columnEnteredAt: { lte: staleBoundary } }, { priority: "high" }],
      column: activeColumn,
    };
  }
  if (filter === "stale") {
    return { columnEnteredAt: { lte: staleBoundary }, column: activeColumn };
  }
  if (filter === "priority") {
    return { priority: "high", column: activeColumn };
  }
  return {};
};

export const getOverviewOrderBy = (
  filter: TasksFilter,
  sort: TasksSort,
): Prisma.TaskOrderByWithRelationInput[] => {
  if (sort === "newest") return [{ createdAt: "desc" }, { id: "desc" }];
  if (sort === "oldest") return [{ columnEnteredAt: "asc" }, { id: "asc" }];
  if (sort === "priority") {
    return [{ priority: "desc" }, { columnEnteredAt: "asc" }, { id: "asc" }];
  }
  if (filter === "all") {
    return [
      { column: { board: { order: "asc" } } },
      { column: { order: "asc" } },
      { order: "asc" },
      { id: "asc" },
    ];
  }
  return [{ columnEnteredAt: "asc" }, { id: "asc" }];
};
