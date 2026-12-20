"use client";

import { useRef } from "react";
import Link from "next/link";
import type { ClientTask } from "@/lib/types";
import type { SimplifiedColumn } from "@/features/column/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Link2,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import AlertConfirmation from "@/components/ui/alert-confirmation";
import TagBadge from "@/components/shared/tag-badge";
import TaskDevShortcuts from "./task-dev-shortcuts";
import { TaskDetailsProperties } from "./task-details-properties";
import { TaskDetailsDescription } from "./task-details-description";
import {
  useTaskDetailsSheet,
  type TaskDetailsBoardContext,
} from "@/features/task/hooks/use-task-details-sheet";
import type { PriorityValue } from "./priority-selector";
import {
  formatFullCreatedDate,
  formatRelativeDate,
} from "@/lib/utils/format-date";

type TaskDetailsSheetProps = {
  task: ClientTask;
  columnId?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  isCompleted?: boolean;
  board?: TaskDetailsBoardContext;
  columns?: Record<string, SimplifiedColumn>;
  onMutate?: () => void;
};

export default function TaskDetailsSheet({
  task,
  columnId,
  open,
  onOpenChange,
  onEdit,
  isCompleted: initialIsCompleted = false,
  board,
  columns: columnsProp,
  onMutate,
}: TaskDetailsSheetProps) {
  const {
    liveTask,
    currentColumnId,
    columns,
    currentStatus,
    boardTitle,
    boardDescription,
    isCompleted,
    isTerminalStatus,
    isDeleting,
    isUpdating,
    isUpdatingField,
    updateField,
    handleDescriptionUpdated,
    confirmDelete,
    setConfirmDelete,
    copiedLink,
    handleCopyLink,
    handleDelete,
    handleMove,
    handleOpenChange,
    handleEdit,
  } = useTaskDetailsSheet({
    task,
    columnId,
    open,
    onOpenChange,
    onEdit,
    isCompleted: initialIsCompleted,
    board,
    columns: columnsProp,
    onMutate,
  });

  const cancelDescriptionEditRef = useRef<(() => void) | null>(null);

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange} modal={false}>
        <SheetContent
          side="right"
          hideClose
          onFocusOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            if (cancelDescriptionEditRef.current) {
              event.preventDefault();
              cancelDescriptionEditRef.current();
            }
          }}
          onPointerDownOutside={(event) => {
            const target = event.target as HTMLElement | null;
            if (
              target?.closest(
                'button, a, input, textarea, select, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="listbox"], [role="checkbox"], [data-task-card], [data-radix-popper-content-wrapper]',
              )
            ) {
              event.preventDefault();
            }
          }}
          className="border-border bg-background flex h-full max-h-dvh w-full flex-col gap-0 overflow-hidden border-s p-0 shadow-2xl sm:inset-y-3 sm:right-3 sm:h-[calc(100dvh-1.5rem)] sm:max-w-lg sm:rounded-xl sm:border sm:border-border/80 sm:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)] md:max-w-xl lg:max-w-2xl"
        >
          <SheetHeader className="border-border/80 shrink-0 border-b px-4 py-2.5 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <SheetClose asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground size-8 shrink-0"
                  title="Close (Esc)"
                >
                  <X className="size-4" />
                  <span className="sr-only">Close</span>
                </Button>
              </SheetClose>

              <div className="flex shrink-0 items-center gap-1.5">
                {board?.href && (
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground h-8 gap-1 px-2.5 text-xs font-medium"
                    title={`Open in ${board.title}`}
                  >
                    <Link href={board.href}>
                      <span className="max-w-28 truncate">{board.title}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground size-8"
                  onClick={() => void handleCopyLink()}
                  title={copiedLink ? "Link copied" : "Copy task link"}
                  aria-label="Copy task link"
                >
                  {copiedLink ? (
                    <Check
                      size={15}
                      className="text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <Link2 size={15} aria-hidden="true" />
                  )}
                  <span className="sr-only">Copy task link</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 px-3 text-xs font-medium shadow-2xs"
                  onClick={handleEdit}
                  title="Edit task details (E)"
                >
                  <Pencil size={13} aria-hidden="true" />
                  <span>Edit</span>
                  <kbd className="bg-muted text-muted-foreground pointer-events-none hidden size-4 items-center justify-center rounded border font-mono text-[9px] leading-none select-none sm:inline-flex">
                    E
                  </kbd>
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 size-8 cursor-pointer transition-colors"
                  onClick={() => setConfirmDelete(true)}
                  disabled={isDeleting}
                  title="Delete task"
                  aria-label="Delete task"
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span className="sr-only">Delete task</span>
                </Button>
              </div>
            </div>

            <SheetTitle className="sr-only">{liveTask.title}</SheetTitle>
            <SheetDescription className="sr-only">
              Task details and full description view
            </SheetDescription>
          </SheetHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-6">
            <div className="max-w-none space-y-5">
              <div>
                <h2
                  className={`text-foreground text-xl leading-snug font-bold tracking-tight select-text sm:text-2xl ${
                    isCompleted
                      ? "text-muted-foreground decoration-muted-foreground/50 line-through"
                      : ""
                  }`}
                >
                  {isCompleted && (
                    <CheckCircle2
                      className="mr-2 inline-flex size-5 translate-y-0.5 text-emerald-500 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  )}
                  {liveTask.title}
                </h2>
              </div>

              <TaskDetailsProperties
                columns={columns}
                currentColumnId={currentColumnId}
                currentStatus={currentStatus}
                priority={liveTask.priority}
                columnEnteredAt={liveTask.columnEnteredAt}
                isTerminalStatus={isTerminalStatus}
                isUpdating={isUpdating}
                isUpdatingField={isUpdatingField}
                onMove={handleMove}
                onPriorityChange={(nextPriority: PriorityValue) =>
                  updateField("priority", nextPriority)
                }
              />

              {liveTask.tags && liveTask.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {liveTask.tags.map((tag) => (
                    <TagBadge key={tag} tag={tag} size="sm" showDot />
                  ))}
                </div>
              )}

              <div className="border-border/60 border-t" />

              <TaskDetailsDescription
                task={liveTask}
                columnId={currentColumnId}
                boardTitle={boardTitle}
                boardDescription={boardDescription}
                isSheetOpen={open}
                cancelEditRef={cancelDescriptionEditRef}
                onDescriptionUpdated={handleDescriptionUpdated}
              />
            </div>
          </div>

          <TaskDevShortcuts task={liveTask} />

          {liveTask.createdAt && (
            <div className="border-border/60 bg-muted/20 text-muted-foreground flex shrink-0 items-center justify-between border-t px-5 py-3 text-xs sm:px-6">
              <span
                className="inline-flex items-center gap-1.5"
                title={formatFullCreatedDate(liveTask.createdAt)}
              >
                <CalendarDays className="size-3.5" aria-hidden="true" />
                <time
                  dateTime={new Date(liveTask.createdAt).toISOString()}
                  suppressHydrationWarning
                >
                  Created {formatRelativeDate(liveTask.createdAt)}
                </time>
              </span>
              <span className="text-muted-foreground/70 hidden items-center gap-1.5 text-[11px] sm:inline-flex">
                <kbd className="bg-muted text-muted-foreground pointer-events-none rounded border px-1.5 py-0.5 font-mono text-[0.625rem] select-none">
                  Esc
                </kbd>
                <span>to close</span>
              </span>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertConfirmation
        open={confirmDelete}
        setOpen={setConfirmDelete}
        title="Delete task"
        description={`Permanently delete "${liveTask.title}"? This action cannot be undone.`}
        confirmLabel="Delete task"
        isPending={isDeleting}
        onClick={handleDelete}
      />
    </>
  );
}
