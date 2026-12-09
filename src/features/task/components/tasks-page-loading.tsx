import TasksContentSkeleton from "./tasks-content-skeleton";
import TasksPageShell from "./tasks-page-shell";

interface TasksPageLoadingProps {
  basePath?: string;
  backHref?: string;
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
