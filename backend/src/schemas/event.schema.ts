import { z } from 'zod';
import { parseTicketPrice } from '../utils/money.js';

export const EVENT_CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE', 'OTHER'] as const;
export const MAX_SEATS_PER_OPERATION = 10_000;

const eventCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9][A-Z0-9-]{2,31}$/, 'Code must be 3-32 letters, digits or hyphens');

const ticketPriceSchema = z.union([z.string(), z.number()]).transform((value, context) => {
  try {
    return parseTicketPrice(value);
  } catch {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Ticket price must be a non-negative amount with at most two decimals',
    });
    return z.NEVER;
  }
});

const dateTimeSchema = z
  .string()
  .datetime({ offset: true, message: 'startsAt must be an ISO 8601 date-time' })
  .transform((value) => new Date(value));

const eventDetailsSchema = z.object({
  code: eventCodeSchema,
  name: z.string().trim().min(1).max(150),
  venue: z.string().trim().min(1).max(150),
  category: z.enum(EVENT_CATEGORIES),
  startsAt: dateTimeSchema,
  ticketPrice: ticketPriceSchema,
});

export const createEventSchema = eventDetailsSchema.extend({
  availableSeats: z.number().int().min(0).max(1_000_000),
});

// Inventory is intentionally absent: seats change only through atomic add-seats and booking flows.
export const updateEventSchema = eventDetailsSchema
  .partial()
  .refine((fields) => Object.keys(fields).length > 0, 'Provide at least one field to update');

export const addSeatsSchema = z.object({
  seats: z.number().int().min(1).max(MAX_SEATS_PER_OPERATION),
});

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const DECIMAL_TEXT = /^\d+(\.\d{1,2})?$/;

function dateOnlyBoundary(boundary: 'start' | 'end') {
  const suffix = boundary === 'start' ? 'T00:00:00.000Z' : 'T23:59:59.999Z';
  return z
    .string()
    .regex(DATE_ONLY, 'Dates must use YYYY-MM-DD')
    .refine((value) => !Number.isNaN(Date.parse(`${value}${suffix}`)), 'Invalid calendar date')
    .transform((value) => new Date(`${value}${suffix}`));
}

const decimalFilterSchema = z
  .string()
  .regex(DECIMAL_TEXT, 'Prices must be non-negative amounts with at most two decimals');

export const searchEventsSchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    venue: z.string().trim().max(150).optional(),
    category: z.enum(EVENT_CATEGORIES).optional(),
    from: dateOnlyBoundary('start').optional(),
    to: dateOnlyBoundary('end').optional(),
    minPrice: decimalFilterSchema.optional(),
    maxPrice: decimalFilterSchema.optional(),
    sort: z.enum(['startsAt', 'ticketPrice', 'name']).default('startsAt'),
    order: z.enum(['asc', 'desc']).default('asc'),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .refine(
    (filters) => filters.minPrice === undefined || filters.maxPrice === undefined || Number(filters.minPrice) <= Number(filters.maxPrice),
    'minPrice must not exceed maxPrice',
  )
  .refine(
    (filters) => !filters.from || !filters.to || filters.from <= filters.to,
    'from must not be after to',
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
