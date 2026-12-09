import TasksPageLoading from "@/features/task/components/tasks-page-loading";

export default function DemoTasksLoading() {
  return (
    <TasksPageLoading
      basePath="/demo"
      backHref="/demo/overview"
      backLabel="Back to overview"
    />
  );
}
