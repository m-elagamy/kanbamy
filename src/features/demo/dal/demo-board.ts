import "server-only";

import { cache } from "react";
import { createHash } from "node:crypto";
import { Prisma, type Board, type Column, type Priority } from "@prisma/client";
import { generateKeyBetween } from "fractional-indexing";
import db from "@/lib/db";
import {
  type BoardTag,
  type TaskTag,
} from "@/lib/constants";
import { cacheTag } from "next/cache";
import { userBoardIdTag } from "@/lib/cache/tags";

export const DEMO_BOARD_TITLE = "Weekly Focus";
const DEMO_BOARD_DESCRIPTION =
  "Plan your priorities, keep work moving, and finish what matters this week.";
const DEMO_BOARD_TAGS: BoardTag[] = ["personal", "product"];
const DEMO_COLUMN_STATUSES = ["To Do", "Today", "In Progress", "Done"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

type DemoTaskSeed = {
  title: string;
  description?: string;
  priority: Priority;
  tags?: TaskTag[];
  ageDays?: number;
};

const DEMO_TASKS: Record<
  (typeof DEMO_COLUMN_STATUSES)[number],
  DemoTaskSeed[]
> = {
  "To Do": [
    {
      title: "Book a health checkup",
      description: "Call the clinic and schedule a morning appointment.",
      priority: "high",
      tags: ["urgent"],
    },
    {
      title: "Plan next week",
      priority: "low",
      tags: ["docs"],
    },
  ],
  Today: [
    {
      title: "Review monthly budget",
      priority: "medium",
      tags: ["review"],
      ageDays: 3,
    },
    {
      title: "Finish React lesson",
      description:
        "Complete the remaining section and write down the key takeaways.",
      priority: "low",
      tags: ["study"],
    },
  ],
  "In Progress": [
    {
      title: "Update portfolio project",
      description:
        "Polish the case study page before sharing it this week.\n\n- [x] Tighten hero spacing and copy\n- [ ] Review mobile navigation and breakpoints\n- [ ] Verify dark mode contrast on cards",
      priority: "high",
      tags: ["design", "feature"],
      ageDays: 4,
    },
    {
      title: "Read 20 pages",
      priority: "low",
      tags: ["study"],
    },
  ],
  Done: [
    { title: "Morning workout", priority: "low" },
    {
      title: "Reply to important emails",
      description: "Cleared inbox and followed up on pending replies.",
      priority: "low",
      tags: ["review"],
    },
  ],
};

export const getDemoBoardId = (ownerId: string) =>
  `demo_board_${createHash("sha256").update(ownerId).digest("hex")}`;

const isUniqueConstraintError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

type DemoBoard = Board & { columns: Column[] };

async function fetchDemoBoardSummary(ownerId: string) {
  "use cache";
  cacheTag(userBoardIdTag(ownerId, getDemoBoardId(ownerId)));

  return db.board.findFirst({
    where: {
      id: getDemoBoardId(ownerId),
      userId: ownerId,
      user: { isDemo: true },
    },
    select: {
      id: true,
      createdAt: true,
      title: true,
      description: true,
      tags: true,
    },
  });
}

export const getDemoBoardSummary = cache(async (ownerId: string) =>
  fetchDemoBoardSummary(ownerId),
);

export async function ensureDemoBoard(ownerId: string): Promise<DemoBoard> {
  const boardId = getDemoBoardId(ownerId);
  const existing = await db.board.findFirst({
    where: {
      id: boardId,
      userId: ownerId,
      user: { isDemo: true },
    },
    include: { columns: { orderBy: { order: "asc" } } },
  });
  if (existing) return existing;

  const demoOwner = await db.user.findFirst({
    where: { id: ownerId, isDemo: true },
    select: { id: true },
  });
  if (!demoOwner) throw new Error("Demo owner not found.");

  try {
    return await db.$transaction(async (tx) => {
      const minOrderResult = await tx.board.aggregate({
        where: { userId: ownerId },
        _min: { order: true },
      });

      const board = await tx.board.create({
        data: {
          id: boardId,
          title: DEMO_BOARD_TITLE,
          description: DEMO_BOARD_DESCRIPTION,
          tags: DEMO_BOARD_TAGS,
          order: (minOrderResult._min.order ?? 0) - 1,
          userId: ownerId,
        },
      });

      const columns: Column[] = [];
      for (const [order, status] of DEMO_COLUMN_STATUSES.entries()) {
        columns.push(
          await tx.column.create({
            data: { boardId: board.id, status, order },
          }),
        );
      }

      const now = Date.now();
      const tasks = columns.flatMap((column) => {
        const columnTasks = DEMO_TASKS[column.status as (typeof DEMO_COLUMN_STATUSES)[number]];
        let previousOrder: string | null = null;

        return columnTasks.map((task) => {
          const order = generateKeyBetween(previousOrder, null);
          previousOrder = order;
          const { ageDays, ...taskData } = task;

          return {
            ...taskData,
            tags: task.tags ?? [],
            columnId: column.id,
            order,
            ...(ageDays ? { columnEnteredAt: new Date(now - ageDays * DAY_MS) } : {}),
          };
        });
      });

      await tx.task.createMany({ data: tasks });
      await tx.user.update({
        where: { id: ownerId },
        data: { hasCreatedBoardOnce: true },
      });

      return { ...board, columns };
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;

    const concurrentBoard = await db.board.findFirst({
      where: {
        id: boardId,
        userId: ownerId,
        user: { isDemo: true },
      },
      include: { columns: { orderBy: { order: "asc" } } },
    });
    if (concurrentBoard) return concurrentBoard;
    throw error;
  }
}
