// Pure business rules. Services call these inside transactions, after locking the rows involved,
// so decisions are made against the state they will commit.

export type RuleFailureCode =
  | 'EVENT_STARTED'
  | 'INSUFFICIENT_SEATS'
  | 'FORBIDDEN'
  | 'BOOKING_ALREADY_CANCELLED';

export type RuleResult = { ok: true } | { ok: false; code: RuleFailureCode; message: string };

const ok: RuleResult = { ok: true };

export function hasEventStarted(startsAt: Date, now: Date): boolean {
  return startsAt.getTime() <= now.getTime();
}

export function checkBookingRules(input: {
  startsAt: Date;
  now: Date;
  tickets: number;
  availableSeats: number;
}): RuleResult {
  if (hasEventStarted(input.startsAt, input.now)) {
    return { ok: false, code: 'EVENT_STARTED', message: 'Bookings are closed because this event has started.' };
  }
  if (input.tickets > input.availableSeats) {
    return {
      ok: false,
      code: 'INSUFFICIENT_SEATS',
      message: `Only ${input.availableSeats} seat(s) remain for this event.`,
    };
  }
  return ok;
}

export function checkCancellationRules(input: {
  bookingStatus: 'CONFIRMED' | 'CANCELLED';
  bookingUserId: string;
  requesterId: string;
  startsAt: Date;
  now: Date;
}): RuleResult {
  if (input.bookingUserId !== input.requesterId) {
    return { ok: false, code: 'FORBIDDEN', message: 'You can only cancel your own bookings.' };
  }
  if (input.bookingStatus === 'CANCELLED') {
    return { ok: false, code: 'BOOKING_ALREADY_CANCELLED', message: 'This booking is already cancelled.' };
  }
  if (hasEventStarted(input.startsAt, input.now)) {
    return { ok: false, code: 'EVENT_STARTED', message: 'Bookings cannot be cancelled after the event starts.' };
  }
  return ok;
}
