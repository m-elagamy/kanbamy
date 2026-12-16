import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { RotateCcw, X } from "lucide-react";
import type { TasksFilter, TasksSort } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import EmptyResultsIllustration from "@/components/ui/empty-results-illustration";
import EmptyTasksIllustration from "@/components/ui/empty-tasks-illustration";
import { getMaxSafePage, TASKS_PAGE_SIZE } from "@/lib/constants";
import {
  TASK_FILTERS,
  TASK_FILTER_VALUES,
  TASK_SORT_VALUES,
} from "@/features/task/data/task-filters";
import { buildTasksUrl } from "@/lib/workspace/url";
import {
  getWorkspaceColumnsByBoardIds,
  getWorkspaceTasksOverviewPageForUser,
} from "@/features/task/dal/workspace-task-queries";
import Pagination from "@/components/shared/pagination";
import TasksFilterNav from "./tasks-filter-nav";
import TasksList from "./tasks-list";
import TasksSkeletonHintSync from "./tasks-skeleton-hint-sync";

type SearchParams = Promise<{
  filter?: string;
  page?: string;
  q?: string;
  sort?: string;
}>;

interface TasksContentProps {
  searchParams: SearchParams;
  getOwnerId: () => Promise<string>;
  basePath: string;
}

export default async function TasksContent({
  searchParams,
  getOwnerId,
  basePath,
}: TasksContentProps) {
  const [params, ownerId] = await Promise.all([
    searchParams,
    getOwnerId(),
    connection(),
  ]);

  const filter = (params.filter ?? "all") as TasksFilter;
  const sort = (params.sort ?? "default") as TasksSort;
  const page = Number(params.page ?? "1");
  const rawQuery = params.q ?? "";
  const query = rawQuery.trim().slice(0, 100);

  const MAX_SAFE_PAGE = getMaxSafePage(TASKS_PAGE_SIZE);
  const isInvalidFilter = !TASK_FILTER_VALUES.has(filter);
  const isInvalidSort = !TASK_SORT_VALUES.has(sort);
  const isInvalidPage = !Number.isSafeInteger(page) || page < 1 || page > MAX_SAFE_PAGE;

  if (isInvalidFilter || isInvalidSort || isInvalidPage) {
    redirect(buildTasksUrl(basePath, "all", 1, query));
  }

  if (
    params.page === "1" ||
    params.filter === "all" ||
    params.sort === "default" ||
    query !== rawQuery
  ) {
    redirect(buildTasksUrl(basePath, filter, page, query, sort));
  }

  const result = await getWorkspaceTasksOverviewPageForUser(
    ownerId,
    filter,
    page,
    query,
    TASKS_PAGE_SIZE,
    sort,
  );
  const totalPages = Math.max(1, Math.ceil(result.totalCount / TASKS_PAGE_SIZE));

  if (page > totalPages) {
    redirect(buildTasksUrl(basePath, filter, totalPages, query, sort));
  }

  const { items, counts } = result;
  const columnsByBoard = await getWorkspaceColumnsByBoardIds(
    ownerId,
    items.map((task) => task.board.id),
  );
  const rangeStart = (page - 1) * TASKS_PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * TASKS_PAGE_SIZE, result.totalCount);

  return (
    <>
      <TasksSkeletonHintSync count={items.length} />
      <TasksFilterNav
        filters={TASK_FILTERS}
        counts={counts}
        filter={filter}
        sort={sort}
        basePath={basePath}
        query={query}
      />

      {items.length === 0 ? (
        <div className="border-border/80 bg-card/40 shrink-0 rounded-xl border shadow-xs">
          <EmptyState
            size="compact"
            className="min-h-64 py-10"
            illustration={
              query || filter !== "all" ? (
                <EmptyResultsIllustration />
              ) : (
                <EmptyTasksIllustration />
              )
            }
            title={
              query || filter !== "all" ? "No matching tasks" : "No tasks yet"
            }
            description={
              query
                ? "Try adjusting your search query or switching to another filter."
                : filter === "all"
                  ? "Create a task on one of your boards to see it here."
                  : "Try another filter or return when your workflow changes."
            }
            action={
              query || filter !== "all" ? (
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={
                      query
                        ? buildTasksUrl(basePath, filter, 1, "", sort)
                        : buildTasksUrl(basePath, "all", 1, "", sort)
                    }
                  >
                    {query ? (
                      <>
                        <X className="size-3.5" aria-hidden="true" />
                        <span>Clear search</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        <span>View all tasks</span>
                      </>
                    )}
                  </Link>
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          <TasksList
            items={items}
            columnsByBoard={columnsByBoard}
            basePath={basePath}
          />

          {totalPages > 1 && (
            <div className="mt-4 flex shrink-0 flex-col items-center justify-between gap-3 sm:grid sm:grid-cols-3">
              <p className="text-muted-foreground text-xs" aria-live="polite">
                Showing{" "}
                <span className="text-foreground font-semibold tabular-nums">{rangeStart}–{rangeEnd}</span>{" "}
                of{" "}
                <span className="text-foreground font-semibold tabular-nums">{result.totalCount}</span>{" "}
                {result.totalCount === 1 ? "task" : "tasks"}
              </p>
              <div className="flex justify-center">
                <Pagination
                  className="mt-0"
                  ariaLabel="Tasks pagination"
                  currentPage={page}
                  totalPages={totalPages}
                  hrefForPage={(pageNumber) =>
                    buildTasksUrl(basePath, filter, pageNumber, query, sort)
                  }
                />
              </div>
              <p className="text-muted-foreground text-xs tabular-nums sm:text-right">
                Page {page} of {totalPages}
              </p>
            </div>
          )}
        </>
      )}
    </>
  );
}
