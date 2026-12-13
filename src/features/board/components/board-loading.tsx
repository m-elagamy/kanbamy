import BoardSkeleton from "@/features/board/components/board-skeleton";

export default function BoardLoading() {
  return <BoardSkeleton columnsNumber={4} tasksPerColumn={[3, 2, 2, 2]} />;
}
