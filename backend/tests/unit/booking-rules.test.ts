import { describe, expect, it } from 'vitest';
import { checkBookingRules, checkCancellationRules, hasEventStarted } from '../../src/services/booking-rules.js';

const now = new Date('2027-03-01T12:00:00.000Z');
const upcoming = new Date('2027-03-02T12:00:00.000Z');
const started = new Date('2027-02-28T12:00:00.000Z');

describe('hasEventStarted', () => {
  it('treats the exact start instant as started', () => {
    expect(hasEventStarted(now, now)).toBe(true);
  });

  it('reports upcoming events as not started', () => {
    expect(hasEventStarted(upcoming, now)).toBe(false);
  });
});

describe('checkBookingRules', () => {
  it('accepts a request for an upcoming event with enough seats', () => {
    expect(checkBookingRules({ startsAt: upcoming, now, tickets: 2, availableSeats: 2 })).toEqual({ ok: true });
  });

  it('rejects events that have already started', () => {
    expect(checkBookingRules({ startsAt: started, now, tickets: 1, availableSeats: 10 })).toMatchObject({
      ok: false,
      code: 'EVENT_STARTED',
    });
  });

  it('rejects requests larger than the remaining inventory', () => {
    expect(checkBookingRules({ startsAt: upcoming, now, tickets: 3, availableSeats: 2 })).toMatchObject({
      ok: false,
      code: 'INSUFFICIENT_SEATS',
    });
  });

  it('rejects booking a sold-out event', () => {
    expect(checkBookingRules({ startsAt: upcoming, now, tickets: 1, availableSeats: 0 })).toMatchObject({
      ok: false,
      code: 'INSUFFICIENT_SEATS',
    });
  });

  it('checks the start time before inventory', () => {
    expect(checkBookingRules({ startsAt: started, now, tickets: 1, availableSeats: 0 })).toMatchObject({
      code: 'EVENT_STARTED',
    });
  });
});

describe('checkCancellationRules', () => {
  const base = {
    bookingStatus: 'CONFIRMED' as const,
    bookingUserId: 'user-a',
    requesterId: 'user-a',
    startsAt: upcoming,
    now,
  };

  it('allows the owner to cancel a confirmed booking before the event starts', () => {
    expect(checkCancellationRules(base)).toEqual({ ok: true });
  });

  it('forbids cancellation by anyone other than the booking owner', () => {
    expect(checkCancellationRules({ ...base, requesterId: 'user-b' })).toMatchObject({ ok: false, code: 'FORBIDDEN' });
  });

  it('rejects cancelling a booking that is already cancelled', () => {
    expect(checkCancellationRules({ ...base, bookingStatus: 'CANCELLED' })).toMatchObject({
      ok: false,
      code: 'BOOKING_ALREADY_CANCELLED',
    });
  });

  it('rejects cancellation once the event has started', () => {
    expect(checkCancellationRules({ ...base, startsAt: started })).toMatchObject({ ok: false, code: 'EVENT_STARTED' });
  });
});
