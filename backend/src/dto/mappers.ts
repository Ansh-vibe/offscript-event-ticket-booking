import type { Booking, Event, User } from '@prisma/client';
import { formatMoney } from '../utils/money.js';

// Responses are built explicitly so internal fields such as passwordHash can never leak.
export function toUserDto(user: Pick<User, 'id' | 'email' | 'role' | 'createdAt'>) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export function toEventDto(event: Event) {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.startsAt.toISOString(),
    ticketPrice: formatMoney(event.ticketPrice),
    availableSeats: event.availableSeats,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

function toEventSummaryDto(event: Event) {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    startsAt: event.startsAt.toISOString(),
  };
}

export function toBookingDto(booking: Booking & { event: Event }) {
  return {
    id: booking.id,
    status: booking.status,
    tickets: booking.tickets,
    ticketPrice: formatMoney(booking.ticketPrice),
    totalPrice: formatMoney(booking.totalPrice),
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    event: toEventSummaryDto(booking.event),
  };
}
