import { toBookingDto } from '../dto/mappers.js';
import { AppError } from '../utils/errors.js';
import { multiplyTickets } from '../utils/money.js';
import { prisma } from '../utils/prisma.js';
import { checkBookingRules, checkCancellationRules, type RuleFailureCode, type RuleResult } from './booking-rules.js';
import { lockEventRow } from './locks.js';

const RULE_STATUS: Record<RuleFailureCode, number> = {
  EVENT_STARTED: 409,
  INSUFFICIENT_SEATS: 409,
  FORBIDDEN: 403,
  BOOKING_ALREADY_CANCELLED: 409,
};

function ruleError(rule: Extract<RuleResult, { ok: false }>): AppError {
  return new AppError(RULE_STATUS[rule.code], rule.code, rule.message);
}

function bookingNotFound(): AppError {
  return new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
}

export async function bookTickets(input: { userId: string; eventId: string; tickets: number; now: Date }) {
  const booking = await prisma.$transaction(async (tx) => {
    // Locking the event serializes every booking for it, so the seat check and decrement below
    // cannot interleave with another request and oversell the event.
    await lockEventRow(tx, input.eventId);
    const event = await tx.event.findUnique({ where: { id: input.eventId } });
    if (!event) throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');

    const rule = checkBookingRules({
      startsAt: event.startsAt,
      now: input.now,
      tickets: input.tickets,
      availableSeats: event.availableSeats,
    });
    if (!rule.ok) throw ruleError(rule);

    await tx.event.update({
      where: { id: event.id },
      data: { availableSeats: { decrement: input.tickets } },
    });

    // Price and total are snapshotted so later price changes never alter past bookings.
    return tx.booking.create({
      data: {
        userId: input.userId,
        eventId: event.id,
        tickets: input.tickets,
        ticketPrice: event.ticketPrice,
        totalPrice: multiplyTickets(event.ticketPrice, input.tickets),
      },
      include: { event: true },
    });
  });

  return toBookingDto(booking);
}

export async function cancelBooking(input: { userId: string; bookingId: string; now: Date }) {
  const booking = await prisma.$transaction(async (tx) => {
    const reference = await tx.booking.findUnique({
      where: { id: input.bookingId },
      select: { eventId: true },
    });
    if (!reference) throw bookingNotFound();

    // Lock order is event then booking, matching bookTickets. Re-reading the booking after the lock
    // means a concurrent cancellation is seen and rejected instead of restoring seats twice.
    await lockEventRow(tx, reference.eventId);
    const current = await tx.booking.findUnique({
      where: { id: input.bookingId },
      include: { event: true },
    });
    if (!current) throw bookingNotFound();

    const rule = checkCancellationRules({
      bookingStatus: current.status,
      bookingUserId: current.userId,
      requesterId: input.userId,
      startsAt: current.event.startsAt,
      now: input.now,
    });
    if (!rule.ok) throw ruleError(rule);

    const cancelled = await tx.booking.update({
      where: { id: current.id },
      data: { status: 'CANCELLED', cancelledAt: input.now },
      include: { event: true },
    });
    await tx.event.update({
      where: { id: current.eventId },
      data: { availableSeats: { increment: current.tickets } },
    });
    return cancelled;
  });

  return toBookingDto(booking);
}

export async function listUserBookings(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: [{ bookedAt: 'desc' }, { id: 'asc' }],
  });
  return bookings.map((booking) => toBookingDto(booking));
}
