// Amounts are handled as integer minor units (cents) so previews never use floating-point arithmetic.
// The server remains authoritative: confirmed totals come from the booking response, not from this module.
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function parseAmountToMinorUnits(amount: string): number | null {
  const trimmed = amount.trim();
  if (!AMOUNT_PATTERN.test(trimmed)) return null;
  const [whole, fraction = ''] = trimmed.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function formatMinorUnits(minorUnits: number): string {
  const whole = Math.floor(minorUnits / 100);
  const cents = String(minorUnits % 100).padStart(2, '0');
  return `${whole.toLocaleString('en-US')}.${cents}`;
}

export function calculateTotal(ticketPrice: string, tickets: number): string | null {
  const unitPrice = parseAmountToMinorUnits(ticketPrice);
  if (unitPrice === null || !Number.isInteger(tickets) || tickets < 1) return null;
  return formatMinorUnits(unitPrice * tickets);
}


export function formatMoney(amount: string): string {
  const minorUnits = parseAmountToMinorUnits(amount.replace(/,/g, ''));
  if (minorUnits === null) return amount;
  const whole = Math.floor(minorUnits / 100);
  const paise = minorUnits % 100;
  const grouped = whole.toLocaleString('en-IN');
  return paise === 0 ? `₹${grouped}` : `₹${grouped}.${String(paise).padStart(2, '0')}`;
}
