import { z } from 'zod';

export const MAX_TICKETS_PER_BOOKING = 10;

export const bookingRequestSchema = z.object({
  tickets: z.number().int().min(1).max(MAX_TICKETS_PER_BOOKING),
});

export type BookingRequest = z.infer<typeof bookingRequestSchema>;
