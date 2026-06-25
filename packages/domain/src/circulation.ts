import { z } from 'zod';

export const checkoutSchema = z.object({
  patronBarcode: z.string().min(1),
  itemBarcode: z.string().min(1),
});

export const returnSchema = z.object({
  itemBarcode: z.string().min(1),
  condition: z.enum(['good', 'damaged', 'lost']).default('good'),
});

export const renewSchema = z.object({
  loanId: z.string().min(1),
});

export const loanSearchSchema = z.object({
  patronBarcode: z.string().optional(),
  status: z.enum(['active', 'overdue', 'returned', 'all']).default('all'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ReturnInput = z.infer<typeof returnSchema>;
export type RenewInput = z.infer<typeof renewSchema>;
export type LoanSearchParams = z.infer<typeof loanSearchSchema>;
