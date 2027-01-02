import { cache, Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  CircleCheck,
  CircleAlert,
  ChevronRight,
  SignalHigh,
  LockKeyhole,
} from "lucide-react";
import type { NeedsAttentionPreview, NeedsAttentionTask } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import PrioritySelector from "@/features/task/components/priority-selector";
import { getBoardIdentity } from "@/features/board/utils/board-identity";
import { getTaskAgeDays } from "@/features/task/utils/task-helpers";
import columnStatusOptions from "@/features/column/data/column-status-options";
import { NeedsAttentionItemsSkeleton } from "@/components/dashboard/overview-content-skeleton";
import { buildBoardUrl } from "@/lib/workspace/url";
import ErrorBoundary from "@/components/shared/error-boundary";
import { getNeedsAttentionTasksForUser } from "@/features/task/dal/workspace-task-queries";
import AttentionSkeletonHintSync from "./attention-skeleton-hint-sync";

const loadNeedsAttentionTasks = cache(
  async (getOwnerId: () => Promise<string>): Promise<NeedsAttentionPreview> => {
    const ownerId = await getOwnerId();
    return getNeedsAttentionTasksForUser(ownerId);
  },
);

async function NeedsAttentionCountBadge({
  getOwnerId,
}: {
  getOwnerId: () => Promise<string>;
}) {
  const tasks = await loadNeedsAttentionTasks(getOwnerId);
  const attentionCount = tasks.totalCount ?? tasks.items.length;

  if (attentionCount === 0) {
    return (
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
        0
      </span>
    );
  }

  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10 px-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
      {attentionCount}
    </span>
  );
}

async function NeedsAttentionViewAllLink({
  getOwnerId,
  basePath,
  canNavigateTasks,
}: {
  getOwnerId: () => Promise<string>;
  basePath: "/dashboard" | "/demo";
  canNavigateTasks: boolean;
}) {
  const tasks = await loadNeedsAttentionTasks(getOwnerId);
  const attentionCount = tasks.totalCount ?? tasks.items.length;

  if (attentionCount === 0 || attentionCount === 1) return null;

  if (!canNavigateTasks) {
    return (
      <span
        aria-label="Create an account to view all attention tasks."
        title="Create an account to view all your tasks."
        className="text-muted-foreground inline-flex shrink-0 cursor-not-allowed items-center gap-1 text-sm whitespace-nowrap opacity-70"
      >
        View all
        <LockKeyhole className="size-3.5" aria-hidden="true" />
      </span>
    );
  }

  return (
    <Link
      href={`${basePath}/tasks?filter=attention`}
      className="text-foreground/70 hover:text-primary group flex shrink-0 items-center gap-1 text-sm whitespace-nowrap transition-colors"
    >
      View all
      <ChevronRight
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

function NeedsAttentionEmptyState() {
  return (
    <div className="border-border/70 bg-card/40 flex flex-col items-center justify-center rounded-xl border px-4 py-5 text-center">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 shadow-[0_0_20px_-4px_rgba(16,185,129,0.25)] dark:text-emerald-400">
        <CircleCheck className="size-4" aria-hidden="true" />
      </span>
      <p className="mt-2.5 text-sm font-medium">You’re all caught up</p>
      <p className="text-muted-foreground mt-0.5 text-xs">
        No stale or high-priority tasks right now.
      </p>
    </div>
  );
}

function NeedsAttentionTaskCard({
  task,
  basePath,
  canNavigateTasks,
  now,
}: {
  task: NeedsAttentionTask;
  basePath: string;
  canNavigateTasks: boolean;
  now: number;
}) {
  const isStale =
    task.attentionReason === "stale" ||
    task.attentionReason === "high-priority-stale";
  const taskAgeDays = getTaskAgeDays(task.columnEnteredAt, now);
  const boardIdentity = getBoardIdentity(task.board.title, task.board.id);
  const statusOption =
    columnStatusOptions[task.column.status as keyof typeof columnStatusOptions];
  const StatusIcon = statusOption?.icon;

  const content = (
    <>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <PrioritySelector
            priority={task.priority}
            showLabel={false}
            className="shrink-0"
          />
          <span className="text-foreground group-hover:text-primary truncate text-sm font-medium transition-colors">
            {task.title}
          </span>
        </div>
        <div className="text-muted-foreground flex min-w-0 shrink-0 items-center gap-1.5 text-xs">
          <span
            className={`${boardIdentity.className} flex size-3.5 shrink-0 items-center justify-center rounded-[3px] text-[9px] leading-none font-semibold`}
            aria-hidden="true"
          >
            {boardIdentity.initial}
          </span>
          <span className="max-w-40 truncate">{task.board.title}</span>
        </div>
      </div>

      <div className="flex w-full min-w-0 shrink-0 flex-wrap items-center gap-2 self-start sm:w-auto sm:self-auto">
        {isStale ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
            <Clock3
              className="size-3 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            {taskAgeDays !== null
              ? `${taskAgeDays}d in ${task.column.status}`
              : `Stale in ${task.column.status}`}
          </span>
        ) : task.priority === "high" ? (
          <span
            className="border-border/70 bg-muted/35 text-foreground/85 inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium"
            title={`Status: ${task.column.status}`}
          >
            {StatusIcon && (
              <StatusIcon
                size={11}
                color={statusOption.color}
                className="shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="max-w-28 truncate">{task.column.status}</span>
          </span>
        ) : null}
        {task.priority === "high" && (
          <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <SignalHigh
              className="size-3 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            High priority
          </span>
        )}
        {canNavigateTasks ? (
          <ArrowUpRight
            className="text-muted-foreground/60 group-hover:text-primary hidden size-3.5 shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
            aria-hidden="true"
          />
        ) : (
          <LockKeyhole
            className="text-muted-foreground/60 size-3.5 shrink-0"
            aria-hidden="true"
          />
        )}
      </div>
    </>
  );

  const targetHref = buildBoardUrl(basePath, task.board.id, task.id);

  if (canNavigateTasks) {
    return (
      <Link
        href={targetHref}
        className="hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-ring group flex min-w-0 flex-col items-start justify-between gap-3 px-4 py-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset sm:flex-row sm:items-center"
      >
        {content}
      </Link>
    );
  }

  return (
    <div
      aria-label="Create an account to open tasks directly."
      title="Create an account to open tasks directly."
      className="bg-card/70 flex min-w-0 cursor-not-allowed flex-col items-start justify-between gap-3 px-4 py-2.5 opacity-75 sm:flex-row sm:items-center"
    >
      {content}
    </div>
  );
}

async function NeedsAttentionItems({
  getOwnerId,
  basePath = "/dashboard",
  canNavigateTasks = true,
}: {
  getOwnerId: () => Promise<string>;
  basePath?: "/dashboard" | "/demo";
  canNavigateTasks?: boolean;
}) {
  const tasks = await loadNeedsAttentionTasks(getOwnerId);

  if (tasks.items.length === 0) {
    return (
      <>
        <AttentionSkeletonHintSync count={0} basePath={basePath} />
        <NeedsAttentionEmptyState />
      </>
    );
  }

  return (
    <>
      <AttentionSkeletonHintSync
        count={tasks.items.length}
        basePath={basePath}
      />
      <div className="border-border/80 bg-card divide-border/60 divide-y overflow-hidden rounded-xl border shadow-xs">
        {tasks.items.map((task) => (
          <NeedsAttentionTaskCard
            key={task.id}
            task={task}
            basePath={basePath}
            canNavigateTasks={canNavigateTasks}
            now={tasks.renderedAt}
          />
        ))}
      </div>
    </>
  );
}

export default function NeedsAttentionSection({
  getOwnerId,
  basePath = "/dashboard",
  canNavigateTasks = true,
}: {
  getOwnerId: () => Promise<string>;
  basePath?: "/dashboard" | "/demo";
  canNavigateTasks?: boolean;
}) {
  return (
    <section aria-labelledby="focus-heading" className="shrink-0 space-y-4">
      <div className="space-y-0.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <h2
              id="focus-heading"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <CircleAlert
                className="text-foreground/60 size-4 shrink-0"
                aria-hidden="true"
              />
              Needs attention
            </h2>
            <ErrorBoundary fallback={null}>
              <Suspense fallback={<Skeleton className="h-5 w-6 rounded-full" />}>
                <NeedsAttentionCountBadge getOwnerId={getOwnerId} />
              </Suspense>
            </ErrorBoundary>
          </div>
          <ErrorBoundary fallback={null}>
            <Suspense fallback={<Skeleton className="h-4 w-16 shrink-0" />}>
              <NeedsAttentionViewAllLink
                getOwnerId={getOwnerId}
                basePath={basePath}
                canNavigateTasks={canNavigateTasks}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
        <p className="text-muted-foreground text-sm">
          Stale work and high-priority tasks across your boards.
        </p>
      </div>

      <ErrorBoundary
        title="Unable to load attention items"
        description="We couldn't load your attention tasks right now. Please try again."
      >
        <Suspense fallback={<NeedsAttentionItemsSkeleton />}>
          <NeedsAttentionItems
            getOwnerId={getOwnerId}
            basePath={basePath}
            canNavigateTasks={canNavigateTasks}
          />
        </Suspense>
      </ErrorBoundary>
    </section>
  );
}
