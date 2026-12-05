import { z } from "zod";
import { entityIdSchema } from "@/lib/validation";

const columnStatusSchema = z.object({
  status: z.enum([
    "To Do",
    "Today",
    "Reported",
    "In Progress",
    "Done",
    "Blocked",
    "On Hold",
    "Testing",
    "Under Review",
    "Cancelled",
    "Backlog",
    "Ready for Development",
    "Deployed",
    "Ready for Review",
  ]),
});

export type ColumnStatus = z.infer<typeof columnStatusSchema.shape.status>;

export const columnPositionSchema = z.object({
  boardId: entityIdSchema,
  newColumnOrder: z.array(entityIdSchema).min(1).max(50),
});

export type ColumnPositionSchema = z.infer<typeof columnPositionSchema>;

export default columnStatusSchema;
