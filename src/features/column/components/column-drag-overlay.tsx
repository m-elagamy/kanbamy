import { Badge } from "@/components/ui/badge";
import type { SimplifiedColumn } from "@/features/column/types";
import { useTaskStore } from "@/features/task/stores/task.store";
import { useCollapsedColumnsStore } from "@/features/column/stores/collapsed-columns.store";
import columnStatusOptions from "../data/column-status-options";

type ColumnDragOverlayProps = {
  column: SimplifiedColumn;
  boardId?: string;
};

const EMPTY_TASK_IDS: string[] = [];

export default function ColumnDragOverlay({
  column,
  boardId,
}: ColumnDragOverlayProps) {
  const tasksCount = useTaskStore(
    (state) =>
      state.columnPages[column.id]?.totalCount ??
      (state.columnTaskIds[column.id] ?? EMPTY_TASK_IDS).length,
  );

  const isCollapsed = useCollapsedColumnsStore((state) =>
    boardId
      ? Boolean(state.collapsedColumnIdsByBoard[boardId]?.includes(column.id))
      : false,
  );

  const statusMeta =
    columnStatusOptions[column.status as keyof typeof columnStatusOptions];
  const Icon = statusMeta?.icon;
  const color = statusMeta?.color;

  if (isCollapsed) {
    return (
      <div className="border-primary/35 bg-background/80 z-50 flex h-60 w-12 shrink-0 rotate-[0.6deg] scale-[1.015] cursor-grabbing flex-col items-center justify-between rounded-lg border py-3 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.35)] dark:shadow-[0_22px_52px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md select-none">
        {Icon && (
          <span className="flex size-5 items-center justify-center">
            <Icon size={16} color={color} aria-hidden="true" />
          </span>
        )}

        <span className="text-foreground/80 flex flex-1 items-center justify-center py-4 text-xs font-semibold tracking-wider uppercase [writing-mode:vertical-rl] rotate-180">
          <span className="truncate max-h-36">{column.status}</span>
        </span>

        <Badge
          variant="outline"
          animate={false}
          className="h-5 shrink-0 rounded-md px-1.5 text-[0.6875rem] tabular-nums"
        >
          {tasksCount}
        </Badge>
      </div>
    );
  }

  return (
    <div className="border-primary/35 bg-card/80 relative z-50 flex w-56 rotate-[0.6deg] scale-[1.015] cursor-grabbing items-center justify-between gap-2.5 overflow-hidden rounded-lg border px-3.5 py-2.5 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md select-none dark:shadow-[0_22px_52px_-12px_rgba(0,0,0,0.65)]">
      <div
        aria-hidden="true"
        className="via-primary/60 pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent to-transparent"
      />
      <div className="flex min-w-0 items-center gap-2">
        {Icon && (
          <span className="relative flex size-4 shrink-0 items-center justify-center">
            <Icon size={15} color={color} aria-hidden="true" />
            <span
              aria-hidden="true"
              className="bg-current absolute -bottom-1 left-1/2 h-px w-3.5 -translate-x-1/2 rounded-full"
              style={{ color }}
            />
          </span>
        )}
        <span className="text-foreground truncate text-xs font-semibold tracking-wide">
          {column.status}
        </span>
      </div>

      <Badge
        variant="outline"
        animate={false}
        className="bg-muted/40 border-border/70 text-muted-foreground h-5 shrink-0 rounded-md px-1.5 text-[0.6875rem] font-medium tabular-nums"
      >
        {tasksCount}
      </Badge>
    </div>
  );
}
