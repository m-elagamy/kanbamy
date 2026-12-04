import { z } from "zod";
import { TASK_TAGS } from "@/lib/constants";
import { entityIdSchema, orderCursorSchema } from "@/lib/validation";

export const taskSchema = z.object({
  columnId: z.string().trim().min(1, "Please select a column.").max(128),
  title: z
    .string()
    .trim()
    .min(3, "Task name must be at least 3 characters.")
    .max(50, "Task name must be less than 50 characters."),
  description: z.string().trim().max(2000, "Description too long.").optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium").optional(),
  tags: z
    .preprocess((val) => {
      if (!val) return [];
      if (typeof val === "string") return [val];
      return val;
    }, z.array(z.enum(TASK_TAGS)).default([])),
});

export type TaskSchema = z.infer<typeof taskSchema>;

export const taskSearchSchema = z.object({
  boardId: entityIdSchema.nullable(),
  query: z.string().trim().max(100),
  cursor: entityIdSchema.nullable(),
  limit: z.number().int().min(1).max(50),
});

export type TaskSearchSchema = z.infer<typeof taskSearchSchema>;


export const taskPageSchema = z.object({
  columnId: entityIdSchema,
  cursor: orderCursorSchema.nullable(),
  limit: z.number().int().min(1).max(50),
  priorities: z.array(z.enum(["low", "medium", "high"])).max(3).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export type TaskPageSchema = z.infer<typeof taskPageSchema>;

export const boardTasksFilterSchema = z.object({
  boardId: entityIdSchema,
  columnId: entityIdSchema.optional(),
  priorities: z.array(z.enum(["low", "medium", "high"])).max(3).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export type BoardTasksFilterSchema = z.infer<typeof boardTasksFilterSchema>;

export const taskPositionSchema = z.object({
  taskId: entityIdSchema,
  newColumnId: entityIdSchema,
  previousTaskId: entityIdSchema.nullable(),
  nextTaskId: entityIdSchema.nullable(),
});

export type TaskPositionSchema = z.infer<typeof taskPositionSchema>;
