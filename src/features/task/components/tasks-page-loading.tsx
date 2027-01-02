import TasksContentSkeleton from "./tasks-content-skeleton";
import type { Route } from "next";
import TasksPageShell from "./tasks-page-shell";

interface TasksPageLoadingProps {
  basePath?: string;
  backHref?: Route;
  backLabel?: string;
}

export default function TasksPageLoading({
  basePath = "/dashboard",
  backHref = "/dashboard",
  backLabel = "Back to dashboard",
}: TasksPageLoadingProps) {
  return (
    <TasksPageShell
      basePath={basePath}
      backHref={backHref}
      backLabel={backLabel}
      showSearchShortcut={false}
    >
      <TasksContentSkeleton />
    </TasksPageShell>
  );
}
