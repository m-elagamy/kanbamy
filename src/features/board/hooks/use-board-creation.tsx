"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import useBoardStore from "@/features/board/stores/board.store";
import { useColumnStore } from "@/features/column/stores/column.store";
import { createBoardAction } from "@/features/board/actions/board";
import type { BoardFormValues } from "@/lib/types";

type UseBoardCreationOptions = {
  animateOnCreate?: boolean;
  navigateOnCreate?: boolean;
};

export function useBoardCreation({
  animateOnCreate = false,
  navigateOnCreate = true,
}: UseBoardCreationOptions = {}) {
  const router = useRouter();
  const [hasError, setHasError] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | undefined>();
  const [failedBoard, setFailedBoard] = useState<BoardFormValues | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isNavigating, startNavigation] = useTransition();
  const createBoard = useBoardStore((state) => state.createBoard);
  const setColumns = useColumnStore((state) => state.setColumns);
  const isBusy = isCreating || isNavigating;

  const submitBoardCreation = async (attempt: BoardFormValues) => {
    if (isBusy) return false;
    setIsCreating(true);

    try {
      const result = await createBoardAction(attempt, attempt.id);
      if (!result.success || !result.fields?.id) {
        setErrorDetails(result.debugMessage);
        setHasError(true);
        setFailedBoard(attempt);
        return false;
      }

      const { id, title, description, tags, createdAt, columns } =
        result.fields;
      createBoard({ id, title, description, tags, createdAt });
      setColumns(id, columns);
      setHasError(false);
      setErrorDetails(undefined);
      setFailedBoard(null);
      if (navigateOnCreate) {
        startNavigation(() => {
          router.push(
            animateOnCreate
              ? `/dashboard/${id}?new=1`
              : `/dashboard/${id}?created=1`,
          );
        });
      }
      return true;
    } catch (error) {
      setErrorDetails(
        process.env.NODE_ENV === "development"
          ? error instanceof Error
            ? error.message
            : String(error)
          : undefined,
      );
      setHasError(true);
      setFailedBoard(attempt);
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  const retryBoardCreation = async () => {
    if (!failedBoard) return false;
    return submitBoardCreation(failedBoard);
  };

  const navigateToDashboard = () => {
    if (isBusy) return;
    setHasError(false);
    setErrorDetails(undefined);
    setFailedBoard(null);
    startNavigation(() => {
      router.push("/dashboard");
    });
  };

  return {
    hasError,
    errorDetails,
    failedBoard,
    isCreating: isBusy,
    submitBoardCreation,
    retryBoardCreation,
    navigateToDashboard,
    isRetryAvailable: !!failedBoard && !isCreating,
  };
}
