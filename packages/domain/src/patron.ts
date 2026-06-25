import { z } from 'zod';

export const patronSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  address: z.string().max(500).optional(),
  dateOfBirth: z.string().optional(),
  barcode: z.string().min(1).max(50),
});

export const updatePatronSchema = patronSchema.partial();

export const patronSearchSchema = z.object({
  q: z.string().max(200).default(''),
  status: z.enum(['active', 'suspended', 'expired']).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type PatronInput = z.infer<typeof patronSchema>;
export type UpdatePatronInput = z.infer<typeof updatePatronSchema>;
export type PatronSearchParams = z.infer<typeof patronSearchSchema>;
