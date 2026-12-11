import { Prisma } from '@prisma/client';

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

// Accepts a non-negative amount with at most two decimals. Numbers are checked via their
// shortest decimal representation so 12.345 is rejected rather than silently rounded.
export function parseTicketPrice(value: string | number): string {
  const text = String(value);
  if (!PRICE_PATTERN.test(text)) {
    throw new RangeError(`Invalid ticket price: ${text}`);
  }
  return new Prisma.Decimal(text).toFixed(2);
}

export function multiplyTickets(unitPrice: string | Prisma.Decimal, tickets: number): Prisma.Decimal {
  return new Prisma.Decimal(unitPrice).mul(tickets);
}

export function formatMoney(amount: Prisma.Decimal): string {
  return amount.toFixed(2);
}
