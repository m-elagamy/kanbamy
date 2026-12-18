"use client";

import { type RefObject, useEffect } from "react";
import dynamic from "next/dynamic";
import { Check, Copy, LoaderCircle, NotebookPen, Pencil } from "lucide-react";
import type { ClientTask } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTaskInlineDescription } from "@/features/task/hooks/use-task-inline-description";
import { useWritingImprovement } from "@/features/ai/hooks/use-writing-improvement";

const RichDescription = dynamic(() => import("./rich-description"), {
  ssr: false,
  loading: () => (
    <div className="min-h-16 space-y-2 rounded-lg bg-muted/25 p-3">
      <Skeleton className="h-3.5 w-3/4 bg-muted/60" />
      <Skeleton className="h-3.5 w-1/2 bg-muted/50" />
    </div>
  ),
});

const MarkdownTextarea = dynamic(() => import("./markdown-textarea"), {
  ssr: false,
  loading: () => (
    <div className="space-y-1.5" aria-hidden="true">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-28 rounded-md bg-muted/60" />
          <Skeleton className="h-3.5 w-12 bg-muted/50" />
        </div>
      </div>

      <div className="border-border/80 bg-input/20 rounded-lg border shadow-2xs">
        <div className="border-border/60 bg-muted/20 flex items-center justify-between gap-2 border-b px-2 py-1">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="size-6 rounded bg-muted/50" />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-5 w-16 rounded bg-muted/50" />
            <Skeleton className="h-3 w-11 bg-muted/40" />
          </div>
        </div>

        <div className="min-h-[240px] space-y-2.5 p-3 sm:min-h-[300px]">
          <Skeleton className="h-3.5 w-4/5 bg-muted/55" />
          <Skeleton className="h-3.5 w-3/5 bg-muted/45" />
          <Skeleton className="h-3.5 w-2/5 bg-muted/35" />
        </div>
      </div>
    </div>
  ),
});

type TaskDetailsDescriptionProps = {
  task: ClientTask;
  columnId?: string | null;
  boardTitle?: string;
  boardDescription?: string;
  isSheetOpen: boolean;
  cancelEditRef?: RefObject<(() => void) | null>;
  onDescriptionUpdated?: (description: string) => void;
};

export function TaskDetailsDescription({
  task,
  columnId,
  boardTitle,
  boardDescription,
  isSheetOpen,
  cancelEditRef,
  onDescriptionUpdated,
}: TaskDetailsDescriptionProps) {
  const { copied, copy } = useCopyToClipboard({
    errorMessage: "Failed to copy description",
  });

  const {
    isEditing,
    value: draft,
    isSaving,
    hasDescription,
    hasChanges,
    setValue: setDraft,
    startEditing,
    cancelEditing,
    save,
  } = useTaskInlineDescription({ task, columnId, onDescriptionUpdated });

  const { isImprovingDescription, handleImproveDescription } =
    useWritingImprovement({
      scope: "task",
      title: task.title,
      description: draft,
      boardName: boardTitle,
      boardDescription,
      onApplyTitle: () => {},
      onApplyDescription: setDraft,
    });

  useEffect(() => {
    if (!isSheetOpen) {
      cancelEditing();
    }
  }, [isSheetOpen, cancelEditing]);

  useEffect(() => {
    if (!cancelEditRef) return;
    cancelEditRef.current = isEditing && !isSaving ? cancelEditing : null;
    return () => {
      cancelEditRef.current = null;
    };
  }, [cancelEditRef, isEditing, isSaving, cancelEditing]);

  const handleCopy = async () => {
    if (!task.description) return;
    await copy(task.description);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between pb-0.5">
        <span className="text-muted-foreground/70 text-xs font-semibold tracking-wider uppercase">
          Description
        </span>

        {!isEditing && (
          <div className="flex items-center gap-1.5">
            {task.description && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="border-border/70 bg-card/60 text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground h-6.5 cursor-pointer gap-1.5 rounded-md border px-2 text-[11px] font-medium shadow-2xs transition-colors"
                onClick={() => void handleCopy()}
                title="Copy description"
              >
                {copied ? (
                  <>
                    <Check className="size-3 text-emerald-500" />
                    <span className="text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    <span>Copy</span>
                  </>
                )}
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="border-border/70 bg-card/60 text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground h-6.5 cursor-pointer gap-1.5 rounded-md border px-2 text-[11px] font-medium shadow-2xs transition-colors"
              onClick={startEditing}
              title="Edit description inline"
            >
              <Pencil className="size-3" />
              <span>{hasDescription ? "Edit" : "Add"}</span>
            </Button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="animate-in fade-in-50 space-y-3 duration-150">
          <MarkdownTextarea
            name="description"
            value={draft}
            onChange={setDraft}
            onSubmit={save}
            placeholder="Add description or notes..."
            maxLength={2000}
            disabled={isSaving}
            textareaClassName="min-h-[240px] sm:min-h-[300px] max-h-[50vh] resize-y"
            previewClassName="min-h-[240px] sm:min-h-[300px] max-h-[50vh]"
            onAiImprove={handleImproveDescription}
            isAiImproving={isImprovingDescription}
            isAiDisabled={!draft.trim() || isSaving}
            aiImproveLabel="Improve description with AI"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground/60 hidden text-[11px] sm:inline">
              <kbd className="bg-muted text-muted-foreground rounded border px-1 py-0.5 font-mono text-[10px]">
                Ctrl
              </kbd>{" "}
              +{" "}
              <kbd className="bg-muted text-muted-foreground rounded border px-1 py-0.5 font-mono text-[10px]">
                Enter
              </kbd>{" "}
              to save
            </span>

            <div className="ml-auto flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={cancelEditing}
                className="h-8 cursor-pointer px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isSaving || !hasChanges}
                onClick={() => void save()}
                className="h-8 cursor-pointer gap-1.5 px-3 text-xs font-medium"
              >
                {isSaving ? (
                  <>
                    <LoaderCircle className="size-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : task.description ? (
        <div
          onClick={(e) => {
            if (
              e.target instanceof HTMLElement &&
              e.target.closest("a, button, input")
            ) {
              return;
            }
            if (window.getSelection()?.toString()) {
              return;
            }
            startEditing();
          }}
          title="Click to edit description inline"
          className="group min-h-16 cursor-pointer rounded-lg border border-transparent bg-muted/25 p-3 transition-colors hover:border-border/60 hover:bg-muted/35"
        >
          <RichDescription content={task.description} size="sm" />
        </div>
      ) : (
        <button
          type="button"
          onClick={startEditing}
          className="group border-border/60 bg-muted/15 hover:border-primary/35 hover:bg-muted/25 focus-visible:ring-ring flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed px-4 py-7 text-center transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="border-border/60 bg-background/80 text-muted-foreground/75 group-hover:border-primary/30 group-hover:text-primary flex size-9 items-center justify-center rounded-lg border shadow-2xs transition-colors">
            <NotebookPen className="size-4" aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <p className="text-foreground/80 group-hover:text-foreground text-sm font-medium transition-colors">
              No description yet
            </p>
            <p className="text-muted-foreground/70 text-xs">
              Click to add notes or markdown details
            </p>
          </div>
        </button>
      )}
    </div>
  );
}
