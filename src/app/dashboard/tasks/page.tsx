import { Suspense } from "react";
import type { Metadata } from "next";
import TasksPageShell from "@/features/task/components/tasks-page-shell";
import TasksContent from "@/features/task/components/tasks-content";
import TasksContentSkeleton from "@/features/task/components/tasks-content-skeleton";
import { getAuthenticatedUserId } from "@/lib/auth";

/* eslint-disable @clerk/next/require-auth-protection -- Auth is enforced inside Suspense via getAuthenticatedUserId() and in src/proxy.ts so the tasks shell can prerender with PPR. */

type SearchParams = Promise<{
  filter?: string;
  sort?: string;
  page?: string;
  q?: string;
}>;

export default function TasksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <TasksPageShell
      basePath="/dashboard"
      backHref="/dashboard"
      backLabel="Back to dashboard"
    >
      <Suspense fallback={<TasksContentSkeleton />}>
        <TasksContent
          searchParams={searchParams}
          getOwnerId={getAuthenticatedUserId}
          basePath="/dashboard"
        />
      </Suspense>
    </TasksPageShell>
  );
}

export const metadata: Metadata = {
  title: "Tasks",
  description: "Browse and review tasks across your Kanbamy workspace.",
};
