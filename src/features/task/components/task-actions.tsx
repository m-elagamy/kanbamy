"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Check, Copy, Ellipsis, Eye, SquarePen, TrashIcon } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import type { ClientTask } from "@/lib/types";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { useColumnStore } from "@/features/column/stores/column.store";
import useBoardStore from "@/features/board/stores/board.store";
import { deleteTaskAction, updateTaskPositionAction } from "@/features/task/actions/task";
import { useTaskStore } from "@/features/task/stores/task.store";
import useLoadingStore from "@/lib/stores/loading";
import handleOnError from "@/lib/utils/handle-on-error";
import columnStatusOptions from "@/features/column/data/column-status-options";

const AlertConfirmation = dynamic(
  () => import("@/components/ui/alert-confirmation"),
  {
    loading: () => null,
  },
);

type TaskActionsProps = {
  task: ClientTask;
  columnId: string;
  onEdit: () => void;
  onViewDetails?: () => void;
};

export default function TaskActions({
  task,
  columnId,
  onEdit,
  onViewDetails,
}: Readonly<TaskActionsProps>) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { copied: copiedLink, copy } = useCopyToClipboard({
    errorMessage: "Failed to copy link",
  });
  const boardId = useBoardStore((state) => state.activeBoardId);
  const columns = useColumnStore((state) =>
    boardId ? state.columnsByBoard[boardId] : undefined,
  );
  const destinations = Object.values(columns ?? {})
    .filter((column) => column.id !== columnId)
    .sort((a, b) => a.order - b.order);
  const deleteTask = useTaskStore(
    useShallow((state) => ({
      deleteTask: state.deleteTask,
    })),
  ).deleteTask;
  const { isLoading, isMoving, setIsLoading } = useLoadingStore(
    useShallow((state) => ({
      isLoading: state.isLoading("task", "deleting"),
      isMoving: state.isLoading("task", "updating", task.id),
      setIsLoading: state.setIsLoading,
    })),
  );

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("focus", task.id);
    url.searchParams.delete("task");
    await copy(url.toString());
  };

  const handleDelete = async () => {
    if (isLoading || isMoving) return;
    setIsLoading("task", "deleting", true, task.id);

    try {
      const result = await deleteTaskAction(task.id);

      if (!result.success) {
        handleOnError(result.message, "Failed to delete task");
        setConfirmDelete(false);
      } else {
        deleteTask(columnId, task.id);
      }
    } catch (error) {
      handleOnError(error, "Failed to delete task");
      setConfirmDelete(false);
    } finally {
      setIsLoading("task", "deleting", false, task.id);
    }
  };

  const handleMove = async (destinationId: string) => {
    if (isMoving || isLoading) return;
    setIsLoading("task", "updating", true, task.id);
    const store = useTaskStore.getState();
    try {
      const result = await updateTaskPositionAction(
        task.id,
        destinationId,
        null,
        null,
      );
      if (!result.success) {
        handleOnError(result.message, "Failed to move task");
        return;
      }
      if (useBoardStore.getState().activeBoardId === boardId) {
        const destinationHasMore = Boolean(
          store.columnPages[destinationId]?.nextCursor,
        );
        store.moveTaskBetweenColumns(
          task.id,
          columnId,
          destinationId,
          undefined,
          !destinationHasMore,
        );
        if (result.fields) store.updateTask(task.id, result.fields);
      }
    } catch (error) {
      handleOnError(error, "Failed to move task");
    } finally {
      setIsLoading("task", "updating", false, task.id);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild className="z-10">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={isMoving}
            aria-label={`Actions for ${task.title}`}
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Task Actions:</DropdownMenuLabel>
          {onViewDetails && (
            <DropdownMenuItem
              className="h-8 gap-2 px-2 py-1.5"
              onSelect={onViewDetails}
            >
              <Eye size={16} /> View details
            </DropdownMenuItem>
          )}
          <DropdownMenuItem className="h-8 gap-2 px-2 py-1.5" onSelect={onEdit}>
            <SquarePen size={16} /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="h-8 gap-2 px-2 py-1.5 cursor-pointer"
            onSelect={(e) => {
              e.preventDefault();
              void handleCopyLink();
            }}
          >
            {copiedLink ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
            <span>{copiedLink ? "Link copied" : "Copy link"}</span>
          </DropdownMenuItem>

          {destinations.length > 0 && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                className="h-8 gap-2 px-2 py-1.5"
                disabled={isMoving || isLoading}
              >
                <ArrowRight size={16} /> Move to column
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {destinations.map((column) => {
                  const statusOption =
                    columnStatusOptions[
                      column.status as keyof typeof columnStatusOptions
                    ];
                  const StatusIcon = statusOption?.icon;

                  return (
                    <DropdownMenuItem
                      key={column.id}
                      className="h-8 gap-2 px-2 py-1.5"
                      onSelect={() => void handleMove(column.id)}
                    >
                      {StatusIcon && (
                        <StatusIcon
                          size={16}
                          color={statusOption.color}
                          aria-hidden="true"
                        />
                      )}
                      {column.status}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
          <DropdownMenuItem
            variant="destructive"
            className="h-8 gap-2 px-2 py-1.5"
            onSelect={() => setConfirmDelete(true)}
            disabled={isLoading || isMoving}
          >
            <TrashIcon size={16} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {confirmDelete && (
        <AlertConfirmation
          open={confirmDelete}
          setOpen={setConfirmDelete}
          title="Delete task"
          description={`Permanently delete "${task.title}"? This action cannot be undone.`}
          confirmLabel="Delete task"
          isPending={isLoading}
          onClick={handleDelete}
        />
      )}
    </>
  );
}
