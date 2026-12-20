import { handleSchedule } from "@vercel/schedules";
import db from "@/lib/db";

export const POST = handleSchedule(async (metadata) => {
  const { deletedBoards, clearedTokens } = await deleteExpiredRecords();

  console.warn("[schedule:cleanup] expired demo records cleaned", {
    executionId: metadata.executionId,
    deletedBoards,
    clearedTokens,
  });
});

async function deleteExpiredRecords(): Promise<{
  deletedBoards: number;
  clearedTokens: number;
}> {
  const now = new Date();
  const [boardsResult, usersResult] = await db.$transaction([
    db.board.deleteMany({
      where: {
        user: {
          isDemo: true,
          demoExpiresAt: { lt: now },
        },
      },
    }),
    db.user.updateMany({
      where: {
        isDemo: true,
        demoExpiresAt: { lt: now },
        demoTokenHash: { not: null },
      },
      data: {
        demoTokenHash: null,
      },
    }),
  ]);

  return {
    deletedBoards: boardsResult.count,
    clearedTokens: usersResult.count,
  };
}
