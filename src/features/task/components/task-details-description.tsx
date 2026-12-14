"use client";

import { type RefObject, useEffect } from "react";
import { AlignLeft, Check, Copy, Loader2, Pencil } from "lucide-react";
import type { ClientTask } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTaskInlineDescription } from "@/features/task/hooks/use-task-inline-description";
import { useWritingImprovement } from "@/features/ai/hooks/use-writing-improvement";
import RichDescription from "./rich-description";
import MarkdownTextarea from "./markdown-textarea";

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
                    <Loader2 className="size-3.5 animate-spin" />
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
          className="text-muted-foreground/60 hover:text-muted-foreground group flex w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border/50 bg-muted/10 px-3 py-3 text-left text-sm transition-colors hover:border-border/80 hover:bg-muted/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <AlignLeft
            size={15}
            className="text-muted-foreground/40 group-hover:text-muted-foreground/70 transition-colors"
            aria-hidden="true"
          />
          <span className="italic">Add description or notes...</span>
        </button>
      )}
    </div>
  );
}
