"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BoardContainer from "@/features/board/components/board-container";
import BoardHeaderSkeleton from "@/features/board/components/board-header-skeleton";
import BoardSkeleton from "@/features/board/components/board-skeleton";

function BoardLoadingContent() {
  const searchParams = useSearchParams();

  if (searchParams.get("new") !== "1" && searchParams.get("created") !== "1") {
    return <BoardSkeleton columnsNumber={4} tasksPerColumn={[3, 2, 2, 2]} />;
  }

  return (
    <BoardContainer>
      <BoardHeaderSkeleton />
      <div className="flex-1" aria-hidden="true" />
    </BoardContainer>
  );
}

export default function BoardLoading() {
  return (
    <Suspense
      fallback={<BoardSkeleton columnsNumber={4} tasksPerColumn={[3, 2, 2, 2]} />}
    >
      <BoardLoadingContent />
    </Suspense>
  );
}
