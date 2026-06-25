import { z } from 'zod';

export const placeHoldSchema = z.object({
  patronBarcode: z.string().min(1),
  recordId: z.string().uuid(),
  branch: z.string().max(100).optional(),
});

export const cancelHoldSchema = z.object({
  holdId: z.string().uuid(),
});

export const holdSearchSchema = z.object({
  patronBarcode: z.string().optional(),
  status: z.enum(['pending', 'ready', 'fulfilled', 'cancelled', 'all']).default('all'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type PlaceHoldInput = z.infer<typeof placeHoldSchema>;
export type CancelHoldInput = z.infer<typeof cancelHoldSchema>;
export type HoldSearchParams = z.infer<typeof holdSearchSchema>;
