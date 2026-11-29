import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";
import { useColumnStore } from "@/features/column/stores/column.store";
import { updateColumnPositionAction } from "@/features/column/actions/column";
import handleOnError from "@/lib/utils/handle-on-error";
import type { SimplifiedColumn } from "@/features/column/types";
import useLoadingStore from "@/lib/stores/loading";

const useColumnDndHandlers = (boardId: string) => {
  const [activeColumn, setActiveColumn] = useState<SimplifiedColumn | null>(
    null,
  );
  const setIsLoading = useLoadingStore((state) => state.setIsLoading);

  const { columnsByBoard, reorderColumns, rollbackReorder, clearOperation } = useColumnStore(
    useShallow((state) => ({
      columnsByBoard: state.columnsByBoard,
      reorderColumns: state.reorderColumns,
      rollbackReorder: state.rollbackReorder,
      clearOperation: state.clearOperation,
    })),
  );

  const handleColumnDragStart = ({ active }: DragStartEvent) => {
    const columns = columnsByBoard[boardId] || {};
    const column = columns[String(active.id)];

    if (column) setActiveColumn(column);
  };

  const handleColumnDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveColumn(null);

    if (!over || active.id === over.id) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const columns = columnsByBoard[boardId] || {};
    const sorted = Object.values(columns).sort((a, b) => a.order - b.order);
    const activeIndex = sorted.findIndex((column) => column.id === activeId);
    const overIndex = sorted.findIndex((column) => column.id === overId);

    if (activeIndex === -1 || overIndex === -1) return;

    const reordered = [...sorted];
    const [moved] = reordered.splice(activeIndex, 1);
    reordered.splice(overIndex, 0, moved);
    const newColumnOrder = reordered.map((column) => column.id);

    const operationId = reorderColumns(boardId, activeId, overId);
    setIsLoading("column", "updating", true, activeId);

    updateColumnPositionAction(boardId, newColumnOrder)
      .then((result) => {
        if (!result.success) {
          handleOnError(result.message, "Failed to reorder columns");
          rollbackReorder(operationId ?? undefined);
        } else {
          clearOperation(operationId ?? undefined);
        }
      })
      .catch((error) => {
        handleOnError(error, "Failed to reorder columns");
        rollbackReorder(operationId ?? undefined);
      })
      .finally(() => {
        setIsLoading("column", "updating", false, activeId);
      });
  };

  const handleColumnDragCancel = () => setActiveColumn(null);

  return {
    activeColumn,
    handleColumnDragStart,
    handleColumnDragEnd,
    handleColumnDragCancel,
  };
};

export default useColumnDndHandlers;
