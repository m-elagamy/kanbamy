import { Suspense } from "react";
import type { Metadata } from "next";
import BoardsPageShell from "@/features/board/components/boards-page-shell";
import BoardsContent from "@/features/board/components/boards-content";
import BoardsContentSkeleton from "@/features/board/components/boards-content-skeleton";

/* eslint-disable @clerk/next/require-auth-protection -- Auth is enforced inside Suspense via BoardsContent (getAuthenticatedUserId()) and in src/proxy.ts so the boards shell can prerender with PPR. */

type SearchParams = Promise<{ page?: string; q?: string }>;

export default function BoardsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <BoardsPageShell backHref="/dashboard" backLabel="Back to dashboard">
      <Suspense fallback={<BoardsContentSkeleton />}>
        <BoardsContent searchParams={searchParams} />
      </Suspense>
    </BoardsPageShell>
  );
}

export const metadata: Metadata = {
  title: "All Boards",
  description: "Browse all of your Kanbamy boards.",
};
