"use client";

import { createContext } from "react";

export const DndTaskMoveSuccessContext = createContext<string | null>(null);
export const DndTaskMoveSuccessTriggerContext = createContext<
  (taskId: string) => void
>(() => {});
export const DndActiveDragTypeContext = createContext<"task" | "column" | null>(
  null,
);
export const DndIsOverTaskContext = createContext<boolean>(false);
export const DndOverColumnIdContext = createContext<string | null>(null);
