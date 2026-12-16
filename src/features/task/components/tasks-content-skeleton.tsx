import { ArrowDownWideNarrow, ChevronDown, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { TASK_FILTERS } from "@/features/task/data/task-filters";
import { TASKS_PAGE_SIZE } from "@/lib/constants";

export default function TasksContentSkeleton() {
  return (
    <>
      <div className="mb-4 flex shrink-0 flex-col gap-3.5">
        <div className="border-border/70 relative border-b">
          <div
            aria-hidden="true"
            className="scrollbar-hide -mb-px flex items-center gap-1 overflow-x-auto sm:gap-2"
          >
            {TASK_FILTERS.map(({ value, label }) => (
              <span
                key={value}
                className="text-muted-foreground relative inline-flex shrink-0 items-center gap-1.5 px-2.5 pb-2.5 pt-1 text-xs font-medium sm:text-[13px]"
              >
                <span>{label}</span>
                <Skeleton className="h-4 w-6 rounded-full" />
              </span>
            ))}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center gap-2 sm:gap-2.5"
        >
          <div className="border-border/80 bg-card/60 relative flex h-9 min-w-0 flex-1 items-center rounded-lg border shadow-xs">
            <div className="text-muted-foreground pl-3 pr-2">
              <Search className="size-3.5" aria-hidden="true" />
            </div>
            <span className="text-muted-foreground/70 truncate pr-3 text-xs sm:text-[13px]">
              Search tasks...
            </span>
            <kbd className="bg-muted text-muted-foreground ml-auto mr-2.5 hidden rounded border px-1.5 py-0.5 font-mono text-[0.625rem] select-none sm:inline-flex">
              /
            </kbd>
          </div>
          <div className="border-border/80 bg-card/60 text-muted-foreground flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium shadow-xs">
            <ArrowDownWideNarrow className="size-4 shrink-0" aria-hidden="true" />
            <ChevronDown className="size-4 shrink-0 opacity-50" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="border-border/80 bg-card/70 divide-border/70 divide-y overflow-hidden rounded-xl border shadow-xs md:min-h-0 md:overflow-x-hidden md:overflow-y-auto">
        {Array.from({ length: TASKS_PAGE_SIZE }).map((_, index) => (
          <div
            key={index}
            data-task-skeleton-index={index}
            className="flex min-w-0 items-center justify-between gap-4 px-4 py-2.5 sm:px-4.5"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Skeleton className="size-3.5 shrink-0 rounded-xs" />
                <Skeleton className="h-5 w-44 sm:w-56" />
              </div>
              <div className="flex shrink-0 items-center gap-1.5 pl-5.5 sm:pl-0">
                <Skeleton className="size-3.5 shrink-0 rounded-[3px]" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <Skeleton className="h-[22px] w-20 shrink-0 rounded-md" />
              <span className="hidden size-3.5 shrink-0 sm:block" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex shrink-0 flex-col items-center justify-between gap-3 sm:grid sm:grid-cols-3">
        <Skeleton className="h-4 w-36" />
        <div className="flex justify-center">
          <Skeleton className="h-8 w-28 rounded-md" />
        </div>
        <div className="hidden justify-end sm:flex">
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </>
  );
}
