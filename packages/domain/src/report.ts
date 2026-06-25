import { z } from 'zod';

export const reportParamsSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  branch: z.string().max(100).optional(),
  format: z.enum(['json', 'csv']).default('json'),
});

export type ReportParams = z.infer<typeof reportParamsSchema>;

export const circReportSchema = reportParamsSchema.extend({
  groupBy: z.enum(['day', 'week', 'month']).default('day'),
});

export const inventoryReportSchema = reportParamsSchema.extend({
  branch: z.string().max(100).optional(),
  status: z.enum(['available', 'checked_out', 'all']).default('all'),
});

export const patronReportSchema = reportParamsSchema.extend({
  status: z.enum(['active', 'suspended', 'expired', 'all']).default('all'),
});

export const finesReportSchema = reportParamsSchema.extend({
  status: z.enum(['unpaid', 'paid', 'waived', 'all']).default('all'),
});

export type CircReportParams = z.infer<typeof circReportSchema>;
export type InventoryReportParams = z.infer<typeof inventoryReportSchema>;
export type PatronReportParams = z.infer<typeof patronReportSchema>;
export type FinesReportParams = z.infer<typeof finesReportSchema>;
