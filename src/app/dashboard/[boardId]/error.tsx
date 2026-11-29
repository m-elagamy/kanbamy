"use client";

import BoardErrorContent from "@/features/board/components/board-error-content";

export default function BoardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <BoardErrorContent
      error={error}
      reset={reset}
      returnHref="/dashboard"
      returnLabel="Return to dashboard"
    />
  );
}
