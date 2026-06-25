import { z } from 'zod';

export const eventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:MM'),
  location: z.string().min(1).max(200),
  address: z.string().max(500).optional(),
  category: z.enum(['Children', 'Teens', 'Adults', 'All Ages']),
  capacity: z.number().int().positive(),
});

export const updateEventSchema = eventSchema.partial();

export const eventRegistrationSchema = z.object({
  eventId: z.string().uuid(),
  patronBarcode: z.string().min(1),
});

export const eventSearchSchema = z.object({
  category: z.string().optional(),
  upcoming: z.boolean().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type EventInput = z.infer<typeof eventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;
export type EventSearchParams = z.infer<typeof eventSearchSchema>;
