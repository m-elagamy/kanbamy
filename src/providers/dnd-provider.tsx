"use client";

import { ReactNode, use, useCallback, useEffect, useState } from "react";
import { browser, createPortal } from "react-dom";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import TaskCard from "@/features/task/components/task-card";
import ColumnDragOverlay from "@/features/column/components/column-drag-overlay";
import useDndHandlers from "@/features/task/hooks/use-dnd-handlers";
import useColumnDndHandlers from "@/features/column/hooks/use-column-dnd-handlers";
import { useTaskStore } from "@/features/task/stores/task.store";
import { findColumnIdByTaskId } from "@/features/task/utils/task-helpers";
import {
  dndAnnouncements,
  screenReaderInstructions,
  taskCollisionDetection,
} from "@/features/task/utils/dnd";

type DndProviderProps = {
  children: ReactNode;
  boardId: string;
};

import {
  DndActiveDragTypeContext,
  DndIsOverTaskContext,
  DndOverColumnIdContext,
  DndTaskMoveSuccessContext,
  DndTaskMoveSuccessTriggerContext,
} from "./dnd-context";

const isColumnDrag = (event: { active: { data: { current?: unknown } } }) =>
  (event.active.data.current as { type?: string } | undefined)?.type ===
  "column";

const isOverTaskTarget = (event: { over: { data: { current?: unknown } } | null }) =>
  (event.over?.data.current as { type?: string } | undefined)?.type === "task";

const dropAnimation: DropAnimation = {
  duration: 200,
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0",
      },
    },
  }),
};

const resolveOverColumnId = (event: DragOverEvent): string | null => {
  if (!event.over) return null;
  const overId = String(event.over.id);
  if (isOverTaskTarget(event)) {
    const { columnTaskIds } = useTaskStore.getState();
    return findColumnIdByTaskId(columnTaskIds, overId) ?? null;
  }
  return overId;
};

export const DndProvider = ({ children, boardId }: DndProviderProps) => {
  use(browser());
  const [recentlyMovedTaskId, setRecentlyMovedTaskId] = useState<string | null>(
    null,
  );
  const [activeDragType, setActiveDragType] = useState<
    "task" | "column" | null
  >(null);
  const [isOverTask, setIsOverTask] = useState(false);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);
  const showTaskMoveSuccess = useCallback((taskId: string) => {
    setRecentlyMovedTaskId(taskId);
  }, []);

  useEffect(() => {
    if (!recentlyMovedTaskId) return;
    const timeout = window.setTimeout(
      () => setRecentlyMovedTaskId(null),
      480,
    );
    return () => window.clearTimeout(timeout);
  }, [recentlyMovedTaskId]);

  const {
    activeTask,
    handleDragStart: handleTaskDragStart,
    handleDragOver: handleTaskDragOver,
    handleDragEnd: handleTaskDragEnd,
    handleDragCancel: handleTaskDragCancel,
  } = useDndHandlers();

  const {
    activeColumn,
    handleColumnDragStart,
    handleColumnDragEnd,
    handleColumnDragCancel,
  } = useColumnDndHandlers(boardId);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: {
        start: ["Space"],
        end: ["Space"],
        cancel: ["Escape"],
      },
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    if (isColumnDrag(event)) {
      setActiveDragType("column");
      setIsOverTask(false);
      setOverColumnId(null);
      handleColumnDragStart(event);
    } else {
      setActiveDragType("task");
      setIsOverTask(false);
      setOverColumnId(null);
      handleTaskDragStart(event);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    if (isColumnDrag(event)) return;
    setIsOverTask(isOverTaskTarget(event));
    setOverColumnId(resolveOverColumnId(event));
    handleTaskDragOver(event);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragType(null);
    setIsOverTask(false);
    setOverColumnId(null);
    if (isColumnDrag(event)) {
      handleColumnDragEnd(event);
    } else {
      handleTaskDragEnd(event);
    }
  };

  const handleDragCancel = () => {
    setActiveDragType(null);
    setIsOverTask(false);
    setOverColumnId(null);
    handleTaskDragCancel();
    handleColumnDragCancel();
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={taskCollisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      accessibility={{
        announcements: dndAnnouncements,
        screenReaderInstructions,
      }}
    >
      <DndActiveDragTypeContext.Provider value={activeDragType}>
        <DndIsOverTaskContext.Provider value={isOverTask}>
          <DndOverColumnIdContext.Provider value={overColumnId}>
            <DndTaskMoveSuccessTriggerContext.Provider value={showTaskMoveSuccess}>
              <DndTaskMoveSuccessContext.Provider value={recentlyMovedTaskId}>
                {children}
              </DndTaskMoveSuccessContext.Provider>
            </DndTaskMoveSuccessTriggerContext.Provider>
          </DndOverColumnIdContext.Provider>
        </DndIsOverTaskContext.Provider>
      </DndActiveDragTypeContext.Provider>
      {createPortal(
        <DragOverlay dropAnimation={dropAnimation}>
          {activeTask && <TaskCard task={activeTask} isDragging />}
          {activeColumn && <ColumnDragOverlay column={activeColumn} boardId={boardId} />}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  );
};
