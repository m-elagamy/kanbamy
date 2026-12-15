import type { TasksFilter, TasksSort } from "@/lib/types";

export interface BuildPaginatedUrlOptions {
  basePath: string;
  page?: number;
  query?: string;
  params?: Record<string, string | undefined | null>;
}

export function buildPaginatedUrl({
  basePath,
  page = 1,
  query = "",
  params = {},
}: BuildPaginatedUrlOptions): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, value);
    }
  }

  if (page > 1) {
    searchParams.set("page", String(page));
  }

  const trimmed = query.trim();
  if (trimmed) {
    searchParams.set("q", trimmed);
  }

  const search = searchParams.toString();
  return `${basePath}${search ? `?${search}` : ""}`;
}

export function updateUrlSearchParam(
  pathname: string,
  key: string,
  value: string | null | undefined,
): void {
  const params = new URLSearchParams(window.location.search);
  if (value !== undefined && value !== null && value !== "") {
    params.set(key, value);
  } else {
    params.delete(key);
  }
  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    query ? `${pathname}?${query}` : pathname,
  );
}

export function buildTasksUrl(
  basePath: string,
  filter: TasksFilter = "all",
  page = 1,
  query = "",
  sort: TasksSort = "default",
) {
  return buildPaginatedUrl({
    basePath: `${basePath}/tasks`,
    page,
    query,
    params: {
      filter: filter !== "all" ? filter : undefined,
      sort: sort !== "default" ? sort : undefined,
    },
  });
}

export function buildBoardsUrl(
  page = 1,
  query = "",
  basePath = "/dashboard/boards",
) {
  return buildPaginatedUrl({
    basePath,
    page,
    query,
  });
}

export function buildBoardUrl(
  basePath: string,
  boardId: string,
  focusTaskId?: string,
): string {
  const path = basePath === "/demo" ? "/demo" : `${basePath}/${boardId}`;
  return focusTaskId ? `${path}?focus=${focusTaskId}` : path;
}
