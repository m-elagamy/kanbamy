import { z } from "zod";

export const entityIdSchema = z.string().trim().min(1).max(128);

export const orderCursorSchema = z.string().min(1).max(512);
