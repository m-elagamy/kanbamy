import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { userBoardsTag } from "@/lib/cache/tags";
import db from "@/lib/db";
import type { Prisma } from "@prisma/client";
import type {
  NeedsAttentionPreview,
  NeedsAttentionTask,
  TasksFilter,
  TasksSort,
  WorkspaceTasksPage,
} from "@/lib/types";
import type { SimplifiedColumn } from "@/features/column/types";
import {
  DASHBOARD_FOCUS_PREVIEW_SIZE,
  TERMINAL_COLUMN_STATUSES,
} from "@/lib/constants";
import { getStaleTaskBoundary } from "@/features/task/utils/task-helpers";
import {
  attentionGroups,
  buildTaskSearchWhere,
  getAttentionGroupWhere,
  getOverviewFilterWhere,
  getOverviewOrderBy,
  toWorkspaceTask,
  workspaceTaskSelect,
  type WorkspaceTaskCountSummary,
  type WorkspaceTaskRow,
} from "./workspace-task-helpers";

const getRankedNeedsAttentionPage = async (
  userId: string,
  searchWhere: Prisma.TaskWhereInput,
  staleBoundary: Date,
  page: number,
  limit: number,
  groupCounts?: number[],
): Promise<{ items: WorkspaceTaskRow[]; totalCount: number }> => {
  const counts =
    groupCounts ??
    (await Promise.all(
      attentionGroups.map((group) =>
        db.task.count({
          where: getAttentionGroupWhere(
            group,
            userId,
            searchWhere,
            staleBoundary,
          ),
        }),
      ),
    ));
  const totalCount = counts.reduce((sum, count) => sum + count, 0);
  const pageStart = (page - 1) * limit;
  const pageEnd = pageStart + limit;
  let groupsBeforePage = 0;

  const groupQueries = attentionGroups.map((group, index) => {
    const groupStart = Math.max(pageStart - groupsBeforePage, 0);
    const groupEnd = Math.min(pageEnd - groupsBeforePage, counts[index]);
    const take = Math.max(groupEnd - groupStart, 0);
    groupsBeforePage += counts[index];

    if (take === 0) return Promise.resolve([] as WorkspaceTaskRow[]);

    return db.task.findMany({
      where: getAttentionGroupWhere(group, userId, searchWhere, staleBoundary),
      orderBy: [{ columnEnteredAt: "asc" }, { id: "asc" }],
      skip: groupStart,
      take,
      select: workspaceTaskSelect,
    });
  });

  const groupItems = await Promise.all(groupQueries);
  return { items: groupItems.flat(), totalCount };
};

const queryWorkspaceTaskCounts = async (
  userId: string,
  searchWhere: Prisma.TaskWhereInput,
  staleBoundary: Date,
): Promise<WorkspaceTaskCountSummary> => {
  const [all, open, highPriorityStale, highPriority, otherStale] =
    await Promise.all([
      db.task.count({
        where: { AND: [{ column: { board: { userId } } }, searchWhere] },
      }),
      db.task.count({
        where: {
          AND: [
            {
              column: {
                board: { userId },
                status: { notIn: TERMINAL_COLUMN_STATUSES },
              },
            },
            searchWhere,
          ],
        },
      }),
      ...attentionGroups.map((group) =>
        db.task.count({
          where: getAttentionGroupWhere(
            group,
            userId,
            searchWhere,
            staleBoundary,
          ),
        }),
      ),
    ]);

  return {
    counts: {
      all,
      open,
      attention: highPriorityStale + highPriority + otherStale,
      stale: highPriorityStale + otherStale,
      priority: highPriorityStale + highPriority,
    },
    attentionGroupCounts: [highPriorityStale, highPriority, otherStale],
  };
};

async function fetchNeedsAttentionTasks(
  userId: string,
): Promise<NeedsAttentionPreview> {
  "use cache";
  cacheTag(userBoardsTag(userId));
  cacheLife({ revalidate: 300 });

  const renderedAt = Date.now();
  const staleBoundary = getStaleTaskBoundary(new Date(renderedAt));
  const [totalCount, ...groupItems] = await Promise.all([
    db.task.count({
      where: {
        column: {
          board: { userId },
          status: { notIn: TERMINAL_COLUMN_STATUSES },
        },
        OR: [
          { columnEnteredAt: { lte: staleBoundary } },
          { priority: "high" },
        ],
      },
    }),
    ...attentionGroups.map((group) =>
      db.task.findMany({
        where: getAttentionGroupWhere(group, userId, {}, staleBoundary),
        orderBy: [{ columnEnteredAt: "asc" }, { id: "asc" }],
        take: DASHBOARD_FOCUS_PREVIEW_SIZE,
        select: workspaceTaskSelect,
      }),
    ),
  ]);

  return {
    items: groupItems
      .flat()
      .slice(0, DASHBOARD_FOCUS_PREVIEW_SIZE)
      .map((task) => toWorkspaceTask(task, staleBoundary) as NeedsAttentionTask),
    hasMore: totalCount > DASHBOARD_FOCUS_PREVIEW_SIZE,
    totalCount,
    renderedAt,
  };
}

export const getNeedsAttentionTasksForUser = async (userId: string) =>
  fetchNeedsAttentionTasks(userId);

async function fetchWorkspaceTasksCounts(
  userId: string,
): Promise<WorkspaceTaskCountSummary> {
  "use cache";
  cacheTag(userBoardsTag(userId));
  cacheLife({ revalidate: 300 });

  return queryWorkspaceTaskCounts(userId, {}, getStaleTaskBoundary());
}

const loadWorkspaceTasksOverviewPage = async (
  userId: string,
  filter: TasksFilter,
  page: number,
  query: string,
  limit: number,
  sort: TasksSort = "default",
): Promise<WorkspaceTasksPage> => {
  const renderedAt = Date.now();
  const staleBoundary = getStaleTaskBoundary(new Date(renderedAt));
  const normalizedQuery = query.trim();
  const searchWhere = buildTaskSearchWhere(normalizedQuery);
  const where: Prisma.TaskWhereInput = {
    AND: [
      { column: { board: { userId } } },
      searchWhere,
      getOverviewFilterWhere(filter, staleBoundary),
    ],
  };

  const countsPromise = normalizedQuery
    ? queryWorkspaceTaskCounts(userId, searchWhere, staleBoundary)
    : fetchWorkspaceTasksCounts(userId);

  let tasks: WorkspaceTaskRow[];
  let countSummary: WorkspaceTaskCountSummary;

  if (filter === "attention" && sort === "default") {
    countSummary = await countsPromise;
    ({ items: tasks } = await getRankedNeedsAttentionPage(
      userId,
      searchWhere,
      staleBoundary,
      page,
      limit,
      countSummary.attentionGroupCounts,
    ));
  } else {
    [tasks, countSummary] = await Promise.all([
      db.task.findMany({
        where,
        orderBy: getOverviewOrderBy(filter, sort),
        skip: (page - 1) * limit,
        take: limit,
        select: workspaceTaskSelect,
      }),
      countsPromise,
    ]);
  }

  return {
    items: tasks.map((task) => toWorkspaceTask(task, staleBoundary)),
    totalCount: countSummary.counts[filter],
    counts: countSummary.counts,
  };
};

async function fetchCachedWorkspaceTasksOverviewPage(
  userId: string,
  filter: TasksFilter,
  page: number,
  limit: number,
  sort: TasksSort = "default",
) {
  "use cache";
  cacheTag(userBoardsTag(userId));
  cacheLife({ revalidate: 300 });

  return loadWorkspaceTasksOverviewPage(userId, filter, page, "", limit, sort);
}

export const getWorkspaceTasksOverviewPageForUser = async (
  userId: string,
  filter: TasksFilter,
  page: number,
  query: string,
  limit: number,
  sort: TasksSort = "default",
): Promise<WorkspaceTasksPage> => {
  const normalizedQuery = query.trim();
  if (normalizedQuery) {
    return loadWorkspaceTasksOverviewPage(
      userId,
      filter,
      page,
      normalizedQuery,
      limit,
      sort,
    );
  }

  return fetchCachedWorkspaceTasksOverviewPage(userId, filter, page, limit, sort);
};

export const getWorkspaceColumnsByBoardIds = async (
  userId: string,
  boardIds: string[],
): Promise<Record<string, Record<string, SimplifiedColumn>>> => {
  const uniqueBoardIds = Array.from(new Set(boardIds)).filter(Boolean);
  if (uniqueBoardIds.length === 0) return {};

  const columns = await db.column.findMany({
    where: {
      boardId: { in: uniqueBoardIds },
      board: { userId },
    },
    orderBy: [{ order: "asc" }, { id: "asc" }],
    select: {
      id: true,
      boardId: true,
      status: true,
      order: true,
    },
  });

  const byBoard: Record<string, Record<string, SimplifiedColumn>> = {};
  for (const col of columns) {
    if (!byBoard[col.boardId]) {
      byBoard[col.boardId] = {};
    }
    byBoard[col.boardId][col.id] = {
      id: col.id,
      status: col.status,
      order: col.order,
    };
  }
  return byBoard;
};
