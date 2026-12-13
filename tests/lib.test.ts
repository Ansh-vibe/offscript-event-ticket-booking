import { describe, expect, it } from 'vitest';
import { emptyEventFormValues, validateEventForm } from '@/lib/event-form';
import { describeAvailability, isPastEvent } from '@/lib/format';
import { calculateTotal, formatMoney, parseAmountToMinorUnits } from '@/lib/money';
import { safeNextPath } from '@/lib/redirect';

describe('money previews (integer minor units, no floats)', () => {
  it('parses decimal strings exactly', () => {
    expect(parseAmountToMinorUnits('33.33')).toBe(3333);
    expect(parseAmountToMinorUnits('0.1')).toBe(10);
    expect(parseAmountToMinorUnits('abc')).toBeNull();
    expect(parseAmountToMinorUnits('1.234')).toBeNull();
  });

  it('formats INR amounts with Indian grouping', () => {
    expect(formatMoney('2999.00')).toBe('₹2,999');
    expect(formatMoney('1,598.00')).toBe('₹1,598');
    expect(formatMoney('123456.50')).toBe('₹1,23,456.50');
  });

  it('calculates totals without floating-point drift', () => {
    expect(calculateTotal('33.33', 3)).toBe('99.99');
    expect(calculateTotal('0.10', 3)).toBe('0.30');
    expect(calculateTotal('10.00', 0)).toBeNull();
    expect(calculateTotal('10.00', 1.5)).toBeNull();
  });
});

describe('safeNextPath (open-redirect guard)', () => {
  it('accepts same-origin paths and rejects external targets', () => {
    expect(safeNextPath('/events')).toBe('/events');
    expect(safeNextPath('//evil.example')).toBe('/events');
    expect(safeNextPath('https://evil.example')).toBe('/events');
    expect(safeNextPath(null)).toBe('/events');
  });
});

describe('availability and past-event states', () => {
  it('labels sold-out, low and available inventory', () => {
    expect(describeAvailability(0).tone).toBe('sold-out');
    expect(describeAvailability(3).label).toContain('Only 3');
    expect(describeAvailability(50).tone).toBe('available');
  });

  it('treats started events as past', () => {
    const now = Date.parse('2027-01-01T00:00:00Z');
    expect(isPastEvent('2026-12-31T23:59:59Z', now)).toBe(true);
    expect(isPastEvent('2027-01-01T00:00:01Z', now)).toBe(false);
  });
});

describe('event form validation mirrors the API rules', () => {
  it('flags bad codes, prices and seat counts', () => {
    const values = { ...emptyEventFormValues(), code: 'x', name: 'Show', venue: 'Hall', startsAt: '2027-06-01T19:00', ticketPrice: '-5', availableSeats: '2.5' };
    const errors = validateEventForm(values, 'create');
    expect(errors.code).toBeTruthy();
    expect(errors.ticketPrice).toBeTruthy();
    expect(errors.availableSeats).toBeTruthy();
  });

  it('accepts a valid create payload', () => {
    const values = { ...emptyEventFormValues(), code: 'SHOW-001', name: 'Show', venue: 'Hall', startsAt: '2027-06-01T19:00', ticketPrice: '45.00', availableSeats: '100' };
    expect(validateEventForm(values, 'create')).toEqual({});
  });
});
