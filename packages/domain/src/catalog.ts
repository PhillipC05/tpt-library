import { z } from 'zod';

export const catalogRecordSchema = z.object({
  title: z.string().min(1).max(500),
  author: z.string().min(1).max(300),
  isbn: z.string().max(20).optional(),
  format: z.enum(['Book', 'E-Book', 'Audiobook', 'DVD', 'CD', 'Magazine', 'Other']),
  publisher: z.string().max(200).optional(),
  year: z.number().int().min(1000).max(9999).optional(),
  pages: z.number().int().positive().optional(),
  language: z.string().max(50).optional(),
  description: z.string().max(5000).optional(),
  subjects: z.array(z.string().max(100)).optional(),
});

export const updateCatalogRecordSchema = catalogRecordSchema.partial();

export const itemCopySchema = z.object({
  barcode: z.string().min(1).max(50),
  branch: z.string().min(1).max(100),
  shelf: z.string().max(100).optional(),
});

export const catalogSearchSchema = z.object({
  q: z.string().max(200).default(''),
  format: z.string().max(50).optional(),
  availability: z.enum(['available', 'all']).optional(),
  branch: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CatalogRecordInput = z.infer<typeof catalogRecordSchema>;
export type UpdateCatalogRecordInput = z.infer<typeof updateCatalogRecordSchema>;
export type ItemCopyInput = z.infer<typeof itemCopySchema>;
export type CatalogSearchParams = z.infer<typeof catalogSearchSchema>;
