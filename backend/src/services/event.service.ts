import type { Prisma } from '@prisma/client';
import { toEventDto } from '../dto/mappers.js';
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from '../schemas/event.schema.js';
import { AppError } from '../utils/errors.js';
import { hasPrismaCode } from '../utils/prisma-errors.js';
import { prisma } from '../utils/prisma.js';
import { lockEventRow } from './locks.js';

const MAX_TOTAL_SEATS = 1_000_000;

function eventNotFound(): AppError {
  return new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
}

function duplicateEventCode(): AppError {
  return new AppError(409, 'DUPLICATE_EVENT_CODE', 'An event with this code already exists');
}

export async function getEvent(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw eventNotFound();
  return toEventDto(event);
}

export async function createEvent(input: CreateEventInput) {
  try {
    return toEventDto(await prisma.event.create({ data: input }));
  } catch (error) {
    if (hasPrismaCode(error, 'P2002')) throw duplicateEventCode();
    throw error;
  }
}

export async function updateEvent(id: string, input: UpdateEventInput) {
  try {
    return toEventDto(await prisma.event.update({ where: { id }, data: input }));
  } catch (error) {
    if (hasPrismaCode(error, 'P2025')) throw eventNotFound();
    if (hasPrismaCode(error, 'P2002')) throw duplicateEventCode();
    throw error;
  }
}

// The RESTRICT foreign key from Booking makes this safe under concurrency: a booking committed
// at any point before the delete blocks it, so no booking can be orphaned.
export async function deleteEvent(id: string): Promise<void> {
  try {
    await prisma.event.delete({ where: { id } });
  } catch (error) {
    if (hasPrismaCode(error, 'P2025')) throw eventNotFound();
    if (hasPrismaCode(error, 'P2003')) {
      throw new AppError(409, 'EVENT_HAS_BOOKINGS', 'Events with bookings cannot be deleted');
    }
    throw error;
  }
}

export async function addSeats(id: string, seats: number) {
  return prisma.$transaction(async (tx) => {
    await lockEventRow(tx, id);
    const event = await tx.event.findUnique({ where: { id } });
    if (!event) throw eventNotFound();
    if (event.availableSeats + seats > MAX_TOTAL_SEATS) {
      throw new AppError(409, 'SEAT_LIMIT_EXCEEDED', `Events cannot exceed ${MAX_TOTAL_SEATS} seats`);
    }
    const updated = await tx.event.update({ where: { id }, data: { availableSeats: { increment: seats } } });
    return toEventDto(updated);
  });
}

// Only upcoming events are listed: bookings close when an event starts.
export async function searchEvents(filters: SearchEventsInput, now: Date) {
  const where = buildEventWhere(filters, now);
  const skip = (filters.page - 1) * filters.pageSize;

  const [events, total] = await prisma.$transaction([
    prisma.event.findMany({ where, orderBy: buildOrderBy(filters), skip, take: filters.pageSize }),
    prisma.event.count({ where }),
  ]);

  return {
    data: events.map((event) => toEventDto(event)),
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.ceil(total / filters.pageSize),
    },
  };
}

function buildEventWhere(filters: SearchEventsInput, now: Date): Prisma.EventWhereInput {
  const lowerBound = filters.from && filters.from > now ? filters.from : now;
  const conditions: Prisma.EventWhereInput[] = [{ startsAt: { gte: lowerBound, lte: filters.to } }];

  if (filters.q) {
    conditions.push({
      OR: [
        { name: { contains: filters.q, mode: 'insensitive' } },
        { venue: { contains: filters.q, mode: 'insensitive' } },
      ],
    });
  }
  if (filters.venue) {
    conditions.push({ venue: { contains: filters.venue, mode: 'insensitive' } });
  }
  if (filters.category) {
    conditions.push({ category: filters.category });
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    conditions.push({ ticketPrice: { gte: filters.minPrice, lte: filters.maxPrice } });
  }

  return { AND: conditions };
}

function buildOrderBy(filters: SearchEventsInput): Prisma.EventOrderByWithRelationInput[] {
  const direction = filters.order;
  const primary: Prisma.EventOrderByWithRelationInput =
    filters.sort === 'name'
      ? { name: direction }
      : filters.sort === 'ticketPrice'
        ? { ticketPrice: direction }
        : { startsAt: direction };
  // Secondary key keeps pagination stable when primary values tie.
  return [primary, { id: 'asc' }];
}
