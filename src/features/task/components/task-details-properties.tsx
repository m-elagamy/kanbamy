"use client";

import { Check, ChevronDown, LoaderCircle } from "lucide-react";
import type { SimplifiedColumn } from "@/features/column/types";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import columnStatusOptions from "@/features/column/data/column-status-options";
import PrioritySelector, { type PriorityValue } from "./priority-selector";
import TaskColumnAge from "./task-column-age";

type TaskDetailsPropertiesProps = {
  columns: Record<string, SimplifiedColumn>;
  currentColumnId?: string | null;
  currentStatus?: string;
  priority: string;
  columnEnteredAt?: string | null;
  isTerminalStatus: boolean;
  isUpdating: boolean;
  isUpdatingField: boolean;
  onMove: (destinationId: string) => Promise<void>;
  onPriorityChange: (priority: PriorityValue) => void;
};

export function TaskDetailsProperties({
  columns,
  currentColumnId,
  currentStatus,
  priority,
  columnEnteredAt,
  isTerminalStatus,
  isUpdating,
  isUpdatingField,
  onMove,
  onPriorityChange,
}: TaskDetailsPropertiesProps) {
  const statusConfig = currentStatus
    ? columnStatusOptions[currentStatus as keyof typeof columnStatusOptions]
    : null;
  const StatusIcon = statusConfig?.icon;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {currentStatus && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={isUpdating || isUpdatingField}
                aria-busy={isUpdating && !isUpdatingField}
                className="border-border/80 bg-muted/60 hover:bg-muted text-foreground focus-visible:ring-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
                title="Change status"
              >
                {isUpdating && !isUpdatingField ? (
                  <LoaderCircle
                    size={13}
                    className="text-muted-foreground animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  StatusIcon && (
                    <StatusIcon
                      size={13}
                      style={{ color: statusConfig?.color }}
                      aria-hidden="true"
                    />
                  )
                )}
                <span>{currentStatus}</span>
                <ChevronDown
                  size={12}
                  className="text-muted-foreground/60 -mr-0.5"
                  aria-hidden="true"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44">
              {Object.values(columns)
                .sort((a, b) => a.order - b.order)
                .map((col) => {
                  const opt =
                    columnStatusOptions[
                      col.status as keyof typeof columnStatusOptions
                    ];
                  const OptIcon = opt?.icon;
                  const isCurrent = col.id === currentColumnId;
                  return (
                    <DropdownMenuItem
                      key={col.id}
                      className={cn(
                        "cursor-pointer gap-2 text-xs",
                        isCurrent && "bg-accent/50 font-semibold",
                      )}
                      onClick={() => !isCurrent && void onMove(col.id)}
                    >
                      {OptIcon && (
                        <OptIcon
                          size={14}
                          style={{ color: opt?.color }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="flex-1">{col.status}</span>
                      {isCurrent && (
                        <Check size={13} className="text-primary ml-auto" />
                      )}
                    </DropdownMenuItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <PrioritySelector
          priority={priority}
          showLabel
          iconSize={13}
          disabled={isUpdating || isUpdatingField}
          isLoading={isUpdatingField}
          onChange={onPriorityChange}
          className="border-border/80 bg-muted/60 hover:bg-muted text-foreground h-auto rounded-full border px-2.5 py-1 text-xs font-medium"
        />
      </div>

      {columnEnteredAt && !isTerminalStatus && (
        <TaskColumnAge
          columnEnteredAt={columnEnteredAt}
          columnName={currentStatus || undefined}
          compact={false}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400"
        />
      )}
    </div>
  );
}
