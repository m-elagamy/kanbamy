import type { TasksFilter, TasksSort } from "@/lib/types";
import type { Route } from "next";

export interface BuildPaginatedUrlOptions {
  basePath: "/dashboard/tasks" | "/demo/tasks" | "/dashboard/boards";
  page?: number;
  query?: string;
  params?: Record<string, string | undefined | null>;
}

export function buildPaginatedUrl({
  basePath,
  page = 1,
  query = "",
  params = {},
}: BuildPaginatedUrlOptions): Route {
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
  return search ? `${basePath}?${search}` : basePath;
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
    basePath: basePath === "/demo" ? "/demo/tasks" : "/dashboard/tasks",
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
) {
  return buildPaginatedUrl({
    basePath: "/dashboard/boards",
    page,
    query,
  });
}

export function buildBoardUrl(
  basePath: string,
  boardId: string,
  taskId?: string,
): Route {
  const path = basePath === "/demo" ? "/demo" : `${basePath}/${boardId}`;
  return (taskId ? `${path}?task=${taskId}` : path) as Route;
}
