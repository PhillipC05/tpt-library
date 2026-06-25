import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

export function createPagination(page = 1, pageSize = 20): PaginationInput {
  return paginationSchema.parse({ page, pageSize });
}

export function offsetFromPage(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

export function totalPages(total: number, pageSize: number): number {
  return Math.ceil(total / pageSize);
}
