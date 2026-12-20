import BoardSkeleton from "@/features/board/components/board-skeleton";
import DemoPreparationStatus from "@/features/demo/components/demo-preparation-status";

export default function DemoPreparation() {
  return (
    <div className="bg-background relative flex h-dvh w-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <div
        className="demo-entry-workspace-enter flex min-h-0 min-w-0 flex-1 flex-col"
        aria-hidden="true"
      >
        <BoardSkeleton columnsNumber={4} tasksPerColumn={[2, 2, 2, 2]} />
      </div>

      <div
        className="pointer-events-none fixed inset-0 z-50 bg-black/10 dark:bg-black/20"
        aria-hidden="true"
      />

      <DemoPreparationStatus />
    </div>
  );
}
