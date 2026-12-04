"use server";

/* eslint-disable @clerk/next/require-auth-protection -- Each action validates workspace access through requireWorkspaceAccess(). */

import { Column } from "@prisma/client";
import {
  createColumn,
  updateColumn,
  deleteColumn,
  updateColumnPosition,
} from "@/features/column/dal/column";
import columnStatusSchema, {
  columnPositionSchema,
  type ColumnStatus,
} from "@/features/column/schemas/column";
import type { ServerActionResult } from "@/lib/types";
import handlePrismaError from "@/lib/server/prisma-error-handler";
import {
  revalidateUserBoard,
  revalidateUserBoards,
} from "@/lib/cache/revalidate";
import { withActionGuard } from "@/lib/server/action-guard";
import { entityIdSchema } from "@/lib/validation";

export const createColumnAction = withActionGuard(
  "write",
  async (
    owner,
    boardId: string,
    columnStatus: ColumnStatus,
  ): Promise<ServerActionResult<Column>> => {
  const validatedBoardId = entityIdSchema.safeParse(boardId);
  const validatedData = columnStatusSchema.safeParse({ status: columnStatus });

  if (!validatedBoardId.success || !validatedData.success) {
    return { success: false, message: "Invalid column status." };
  }

  try {
    const createdColumn = await createColumn(
      owner.ownerId,
      validatedBoardId.data,
      validatedData.data.status,
    );

    if (!createdColumn.success || !createdColumn.data) {
      return {
        success: false,
        message: "Failed to create a column.",
      };
    }

    revalidateUserBoard(owner.ownerId, validatedBoardId.data);

    return {
      success: true,
      message: `Column was added successfully.`,
      fields: createdColumn.data,
    };
  } catch (error) {
    return { success: false, message: handlePrismaError(error) };
  }
  },
);

export const updateColumnAction = withActionGuard(
  "write",
  async (
    owner,
    columnId: string,
    data: Partial<Pick<Column, "status">>,
  ): Promise<ServerActionResult<Column>> => {
  const validatedColumnId = entityIdSchema.safeParse(columnId);
  const validatedData = columnStatusSchema.partial().safeParse(data);

  if (!validatedColumnId.success || !validatedData.success) {
    return { success: false, message: "Invalid column status." };
  }

  try {
    const updatedColumn = await updateColumn(
      owner.ownerId,
      validatedColumnId.data,
      validatedData.data,
    );

    if (!updatedColumn.success || !updatedColumn.data) {
      return {
        success: false,
        message: "Failed to update column.",
      };
    }

    revalidateUserBoards(owner.ownerId);
    revalidateUserBoard(owner.ownerId, updatedColumn.data.boardId);

    return {
      success: true,
      message: "Column updated successfully.",
      fields: updatedColumn.data,
    };
  } catch (error) {
    return { success: false, message: handlePrismaError(error) };
  }
  },
);

export const deleteColumnAction = withActionGuard(
  "write",
  async (owner, columnId: string): Promise<ServerActionResult<Column>> => {
  const validatedColumnId = entityIdSchema.safeParse(columnId);
  if (!validatedColumnId.success) {
    return { success: false, message: "Invalid column ID." };
  }

  try {
    const result = await deleteColumn(owner.ownerId, validatedColumnId.data);

    if (!result.success || !result.data) {
      return {
        success: false,
        message: "Failed to delete column",
      };
    }

    revalidateUserBoards(owner.ownerId);
    revalidateUserBoard(owner.ownerId, result.data.boardId);

    return {
      success: true,
      message: "Column deleted successfully",
    };
  } catch (error) {
    return { success: false, message: handlePrismaError(error) };
  }
  },
);

export const updateColumnPositionAction = withActionGuard(
  "write",
  async (
    owner,
    boardId: string,
    newColumnOrder: string[],
  ): Promise<ServerActionResult<null>> => {
  const validatedData = columnPositionSchema.safeParse({
    boardId,
    newColumnOrder,
  });

  if (!validatedData.success) {
    return { success: false, message: "Invalid parameters provided." };
  }

  try {
    const result = await updateColumnPosition(
      owner.ownerId,
      validatedData.data.boardId,
      validatedData.data.newColumnOrder,
    );

    if (!result.success) {
      return { success: false, message: "Failed to reorder columns." };
    }

    revalidateUserBoard(owner.ownerId, validatedData.data.boardId);

    return { success: true, message: "Columns reordered successfully." };
  } catch (error) {
    return { success: false, message: handlePrismaError(error) };
  }
  },
);
