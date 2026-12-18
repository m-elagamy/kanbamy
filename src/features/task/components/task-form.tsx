import { RefObject, useId } from "react";
import type { FormMode, ClientTask } from "@/lib/types";
import GenericForm from "@/components/ui/generic-form";
import FormField from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { CalendarDays, Columns3, LoaderCircle, Plus, Sparkles } from "lucide-react";
import taskPriorities from "@/features/task/data/task-priorities";
import {
  formatCreatedDate,
  formatFullCreatedDate,
  formatRelativeDate,
} from "@/lib/utils/format-date";
import { Label } from "@/components/ui/label";
import TagSelector from "@/components/shared/tag-selector";
import MarkdownTextarea from "./markdown-textarea";
import ColumnModal from "@/features/column/components/column-modal";
import { useTaskFormState } from "@/features/task/hooks/use-task-form-state";

type TaskFormProps = {
  formMode: FormMode;
  task?: ClientTask;
  columnId?: string;
  boardId?: string;
  onClose: () => void;
  onSuccess?: () => void;
};

const TaskForm = ({
  formMode,
  task,
  onClose,
  onSuccess,
  columnId,
  boardId,
}: TaskFormProps) => {
  const tagsFieldId = useId();
  const {
    formRef,
    errors,
    taskFormData,
    handleOnChange,
    handleFormAction,
    isEditMode,
    isLoading,
    titleValue,
    handleTitleChange,
    descriptionValue,
    handleDescriptionChange,
    isImprovingTitle,
    isImprovingDescription,
    isImproving,
    handleImproveTitle,
    handleImproveDescription,
    columnOptions,
    showColumnSelector,
    selectedColumnId,
    isColumnSelectOpen,
    setIsColumnSelectOpen,
    isAddColumnOpen,
    setIsAddColumnOpen,
    handleColumnChange,
    handleColumnCreated,
    selectedTags,
    handleTagsChange,
    isSuggestingTags,
    handleSuggestTags,
  } = useTaskFormState({
    formMode,
    task,
    columnId,
    boardId,
    onClose,
    onSuccess,
  });

  const hasNoColumns = showColumnSelector && columnOptions.length === 0;
  const hasTaskTitle = Boolean(titleValue.trim());
  const suggestTagsLabel = !hasTaskTitle
    ? "Enter a task title first to suggest tags"
    : isSuggestingTags
      ? "Suggesting tags..."
      : "Suggest tags with AI";

  const addColumnAction = (className: string) =>
    boardId ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={className}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => {
          setIsColumnSelectOpen(false);
          setIsAddColumnOpen(true);
        }}
      >
        <Plus aria-hidden="true" />
        Add column
      </Button>
    ) : undefined;

  return (
    <>
      <GenericForm
        formRef={formRef as RefObject<HTMLFormElement>}
        onAction={handleFormAction}
        errors={errors}
        formMode={formMode}
        isLoading={isLoading}
        hasAvailableStatuses={!showColumnSelector || columnOptions.length > 0}
        footerLeft={
          isEditMode && task?.createdAt ? (
            <span
              className="text-muted-foreground/75 inline-flex items-center gap-1.5 text-xs select-none"
              title={formatFullCreatedDate(task.createdAt)}
              aria-label={formatCreatedDate(task.createdAt)}
            >
              <CalendarDays className="size-3.5 opacity-70" aria-hidden="true" />
              <time
                dateTime={new Date(task.createdAt).toISOString()}
                suppressHydrationWarning
              >
                {formatRelativeDate(task.createdAt)}
              </time>
            </span>
          ) : undefined
        }
      >
        <FormField
          type="text"
          name="title"
          label="What's the task?"
          value={titleValue}
          onChange={handleTitleChange}
          error={errors?.title}
          required
          maxLength={50}
          placeholder="e.g., Create a stunning new landing page"
          onAiImprove={handleImproveTitle}
          isAiImproving={isImprovingTitle}
          isAiDisabled={!titleValue.trim() || isImproving}
          aiImproveLabel="Improve title with AI"
        />

        {showColumnSelector ? (
          <FormField
            type="select"
            name="columnId"
            label="Which column?"
            value={selectedColumnId}
            open={isColumnSelectOpen}
            onOpenChange={setIsColumnSelectOpen}
            onChange={handleColumnChange}
            options={columnOptions}
            error={errors?.columnId}
            placeholder="Select a column"
            selectEmptyState={
              hasNoColumns ? (
                <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
                  <Columns3
                    className="text-muted-foreground size-5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="text-foreground text-sm font-medium">
                      No columns yet
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Add a column to place this task.
                    </p>
                  </div>
                  {addColumnAction(
                    "text-primary hover:text-primary h-8 rounded-sm px-2 font-medium",
                  )}
                </div>
              ) : undefined
            }
            selectAction={
              hasNoColumns
                ? undefined
                : addColumnAction(
                    "text-muted-foreground hover:text-primary h-8 w-full justify-start rounded-sm px-2 font-normal",
                  )
            }
          />
        ) : (
          (task?.columnId || columnId) && (
            <FormField
              type="hidden"
              name="columnId"
              defaultValue={task?.columnId ?? columnId}
            />
          )
        )}

        {isEditMode && (
          <FormField type="hidden" name="taskId" defaultValue={task?.id} />
        )}

        <MarkdownTextarea
          name="description"
          label="What needs to be done?"
          value={descriptionValue}
          onChange={handleDescriptionChange}
          error={errors?.description}
          placeholder="e.g., Design a modern, mobile-friendly layout for the homepage"
          maxLength={2000}
          onAiImprove={handleImproveDescription}
          isAiImproving={isImprovingDescription}
          isAiDisabled={
            !descriptionValue.trim() || !titleValue.trim() || isImproving
          }
          aiImproveLabel="Improve description with AI"
        />

        <FormField
          type="select"
          name="priority"
          label="Priority"
          defaultValue={taskFormData.priority}
          onChange={(value) => handleOnChange("priority", value)}
          error={errors?.priority}
          options={taskPriorities}
          placeholder="Select priority"
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor={tagsFieldId}>Tags</Label>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSuggestTags}
              disabled={!hasTaskTitle || isSuggestingTags}
              title={suggestTagsLabel}
              aria-label={suggestTagsLabel}
              className="text-muted-foreground hover:text-foreground hover:bg-muted/50 h-6 gap-1.5 rounded px-2 text-xs font-normal transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-40"
            >
              {isSuggestingTags ? (
                <LoaderCircle
                  className="size-3.5 animate-spin text-primary"
                  aria-hidden="true"
                />
              ) : (
                <Sparkles className="size-3.5!" aria-hidden="true" />
              )}
              <span>
                {isSuggestingTags ? "Suggesting..." : "Suggest with AI"}
              </span>
            </Button>
          </div>

          <TagSelector
            id={tagsFieldId}
            selectedTags={selectedTags}
            onChange={handleTagsChange}
          />
        </div>
      </GenericForm>
      {boardId && (
        <ColumnModal
          boardId={boardId}
          open={isAddColumnOpen}
          onOpenChange={setIsAddColumnOpen}
          onCreated={handleColumnCreated}
        />
      )}
    </>
  );
};

export default TaskForm;
