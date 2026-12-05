import { handleSchedule } from "@vercel/schedules";
import db from "@/lib/db";

export const POST = handleSchedule(async (metadata) => {
  const deletedBoards = await deleteExpiredRecords();

  console.warn("[schedule:cleanup] expired demo boards deleted", {
    executionId: metadata.executionId,
    deletedBoards,
  });
});

async function deleteExpiredRecords(): Promise<number> {
  const result = await db.board.deleteMany({
    where: {
      user: {
        isDemo: true,
        demoExpiresAt: { lt: new Date() },
      },
    },
  });

  return result.count;
}
