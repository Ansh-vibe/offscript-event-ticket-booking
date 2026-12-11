import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '../../src/schemas/auth.schema.js';
import { addSeatsSchema, createEventSchema, searchEventsSchema, updateEventSchema } from '../../src/schemas/event.schema.js';
import { bookingRequestSchema, MAX_TICKETS_PER_BOOKING } from '../../src/schemas/booking.schema.js';

const inOneDay = () => new Date(Date.now() + 86_400_000).toISOString();

describe('registerSchema', () => {
  it('normalizes the email and strips any role supplied by the client', () => {
    const parsed = registerSchema.parse({ email: ' Ada@Example.COM ', password: 'Sup3r-secret', role: 'ADMIN' });
    expect(parsed.email).toBe('ada@example.com');
    expect(parsed).not.toHaveProperty('role');
  });

  it('rejects malformed emails and short passwords with field-level issues', () => {
    const result = registerSchema.safeParse({ email: 'nope', password: 'short' });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(expect.arrayContaining(['email', 'password']));
  });

  it('rejects passwords longer than bcrypt can process (72 bytes)', () => {
    expect(registerSchema.safeParse({ email: 'ada@example.com', password: 'a'.repeat(73) }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('normalizes the email and requires a password', () => {
    expect(loginSchema.parse({ email: 'Ada@Example.com', password: 'anything' }).email).toBe('ada@example.com');
    expect(loginSchema.safeParse({ email: 'ada@example.com', password: '' }).success).toBe(false);
  });
});

describe('createEventSchema', () => {
  const valid = {
    code: 'CONF-2027-01',
    name: 'Nordic Dev Summit',
    venue: 'Oslo Concert Hall',
    category: 'CONFERENCE',
    startsAt: inOneDay(),
    ticketPrice: '49.90',
    availableSeats: 250,
  };

  it('accepts a complete event', () => {
    expect(createEventSchema.safeParse(valid).success).toBe(true);
  });

  it('stores a numeric price as an exact two-decimal string', () => {
    expect(createEventSchema.parse({ ...valid, ticketPrice: 49.9 }).ticketPrice).toBe('49.90');
  });

  it.each(['-1', '1.234', 'abc', '', -5])('rejects invalid ticket price %s', (ticketPrice) => {
    expect(createEventSchema.safeParse({ ...valid, ticketPrice }).success).toBe(false);
  });

  it('rejects event codes with lowercase letters or spaces', () => {
    expect(createEventSchema.safeParse({ ...valid, code: 'conf 2027' }).success).toBe(false);
  });

  it('rejects unknown categories', () => {
    expect(createEventSchema.safeParse({ ...valid, category: 'CARNIVAL' }).success).toBe(false);
  });

  it('rejects invalid dates', () => {
    expect(createEventSchema.safeParse({ ...valid, startsAt: '2027-13-40T99:00:00Z' }).success).toBe(false);
  });

  it('rejects non-integer seat counts', () => {
    expect(createEventSchema.safeParse({ ...valid, availableSeats: 1.5 }).success).toBe(false);
  });
});

describe('updateEventSchema', () => {
  it('accepts partial updates', () => {
    expect(updateEventSchema.safeParse({ name: 'Renamed Summit' }).success).toBe(true);
  });

  it('rejects an empty update', () => {
    expect(updateEventSchema.safeParse({}).success).toBe(false);
  });

  it('does not allow inventory to be changed through a general update', () => {
    expect(updateEventSchema.safeParse({ availableSeats: 5 }).success).toBe(false);
  });
});

describe('bookingRequestSchema', () => {
  it('accepts whole-number ticket quantities within the per-request maximum', () => {
    expect(bookingRequestSchema.parse({ tickets: 2 })).toEqual({ tickets: 2 });
    expect(bookingRequestSchema.safeParse({ tickets: MAX_TICKETS_PER_BOOKING }).success).toBe(true);
  });

  it.each([0, -1, 1.5, '2', null, 'two', undefined, MAX_TICKETS_PER_BOOKING + 1])(
    'rejects ticket quantity %s',
    (tickets) => {
      expect(bookingRequestSchema.safeParse({ tickets }).success).toBe(false);
    },
  );
});

describe('addSeatsSchema', () => {
  it('accepts a positive whole number of seats', () => {
    expect(addSeatsSchema.parse({ seats: 50 })).toEqual({ seats: 50 });
  });

  it.each([0, -3, 2.5, '50'])('rejects seat count %s', (seats) => {
    expect(addSeatsSchema.safeParse({ seats }).success).toBe(false);
  });
});

describe('searchEventsSchema', () => {
  it('applies paging and sorting defaults', () => {
    expect(searchEventsSchema.parse({})).toMatchObject({ page: 1, pageSize: 20, sort: 'startsAt', order: 'asc' });
  });

  it('caps the page size at 50', () => {
    expect(searchEventsSchema.safeParse({ pageSize: '51' }).success).toBe(false);
  });

  it('rejects a minimum price above the maximum price', () => {
    expect(searchEventsSchema.safeParse({ minPrice: '50', maxPrice: '10' }).success).toBe(false);
  });

  it('treats date-only filters as whole UTC days', () => {
    const parsed = searchEventsSchema.parse({ from: '2027-03-01', to: '2027-03-01' });
    expect(parsed.from?.toISOString()).toBe('2027-03-01T00:00:00.000Z');
    expect(parsed.to?.toISOString()).toBe('2027-03-01T23:59:59.999Z');
  });

  it('rejects a start date after the end date', () => {
    expect(searchEventsSchema.safeParse({ from: '2027-03-02', to: '2027-03-01' }).success).toBe(false);
  });

  it('trims the free-text query and rejects overly long input', () => {
    expect(searchEventsSchema.parse({ q: '  jazz  ' }).q).toBe('jazz');
    expect(searchEventsSchema.safeParse({ q: 'x'.repeat(101) }).success).toBe(false);
  });

  it('rejects unknown sort fields so raw column names are never accepted', () => {
    expect(searchEventsSchema.safeParse({ sort: 'passwordHash' }).success).toBe(false);
  });

  it('rejects unknown categories', () => {
    expect(searchEventsSchema.safeParse({ category: 'CARNIVAL' }).success).toBe(false);
  });
});
