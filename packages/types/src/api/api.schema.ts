import * as z from "zod";

export const StandartResponseSchema = z.object({
  message: z.string().min(3, "Please write longer than 3 symbols"),
});

export const PaginationQuerySchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.number().optional()
});