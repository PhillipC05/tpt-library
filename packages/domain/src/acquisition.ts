import { z } from 'zod';

export const vendorSchema = z.object({
  name: z.string().min(1).max(200),
  contactName: z.string().max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(500).optional(),
  notes: z.string().max(2000).optional(),
});

export const updateVendorSchema = vendorSchema.partial();

export const purchaseOrderSchema = z.object({
  vendorId: z.string().uuid(),
  title: z.string().min(1).max(200).optional(),
  lines: z.array(z.object({
    catalogRecordId: z.string().uuid().optional(),
    title: z.string().min(1).max(200),
    quantity: z.number().int().positive(),
    unitPrice: z.number().positive(),
    fund: z.string().max(100).optional(),
  })).min(1),
});

export const acquisitionSearchSchema = z.object({
  status: z.enum(['pending', 'ordered', 'received', 'cancelled', 'all']).default('all'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type VendorInput = z.infer<typeof vendorSchema>;
export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;
export type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;
export type AcquisitionSearchParams = z.infer<typeof acquisitionSearchSchema>;
