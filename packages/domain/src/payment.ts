import { z } from 'zod';

export const fineSchema = z.object({
  patronId: z.string().uuid(),
  loanId: z.string().uuid().optional(),
  description: z.string().min(1).max(500),
  amount: z.number().positive(),
});

export const paymentSchema = z.object({
  patronId: z.string().uuid(),
  fineIds: z.array(z.string().uuid()).min(1),
  amount: z.number().positive(),
  method: z.enum(['cash', 'card', 'check', 'waived']),
  reference: z.string().max(200).optional(),
});

export const fineSearchSchema = z.object({
  patronBarcode: z.string().optional(),
  status: z.enum(['unpaid', 'paid', 'waived', 'all']).default('all'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type FineInput = z.infer<typeof fineSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type FineSearchParams = z.infer<typeof fineSearchSchema>;
