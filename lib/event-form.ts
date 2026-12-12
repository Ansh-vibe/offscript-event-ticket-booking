import type { EventCategory, EventItem, EventInput } from './types';

export const EVENT_CATEGORY_OPTIONS: { value: EventCategory; label: string }[] = [
  { value: 'CONCERT', label: 'Concert' },
  { value: 'CONFERENCE', label: 'Conference' },
  { value: 'SPORTS', label: 'Sport' },
  { value: 'THEATRE', label: 'Theatre' },
  { value: 'OTHER', label: 'Other' },
];

export const CATEGORY_LABELS: Record<EventCategory, string> = Object.fromEntries(
  EVENT_CATEGORY_OPTIONS.map((option) => [option.value, option.label]),
) as Record<EventCategory, string>;

// Mirrors the API rules so most mistakes are caught before a request. The API still validates everything.
export const MAX_SEATS_PER_ADD = 10_000;
export const MAX_TOTAL_SEATS = 1_000_000;
const CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,31}$/;
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: string;
  availableSeats: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>;

export function emptyEventFormValues(): EventFormValues {
  return {
    code: '',
    name: '',
    venue: '',
    category: 'CONCERT',
    startsAt: '',
    ticketPrice: '',
    availableSeats: '',
  };
}

// datetime-local inputs use the viewer's local wall-clock time without a zone suffix.
function toDateTimeLocalValue(isoDate: string): string {
  const date = new Date(isoDate);
  const localMilliseconds = date.getTime() - date.getTimezoneOffset() * 60_000;
  return new Date(localMilliseconds).toISOString().slice(0, 16);
}

export function eventToFormValues(event: EventItem): EventFormValues {
  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: toDateTimeLocalValue(event.startsAt),
    ticketPrice: event.ticketPrice,
    availableSeats: String(event.availableSeats),
  };
}

export function validateEventForm(values: EventFormValues, mode: 'create' | 'edit'): EventFormErrors {
  const errors: EventFormErrors = {};
  const code = values.code.trim().toUpperCase();
  const name = values.name.trim();
  const venue = values.venue.trim();

  if (!CODE_PATTERN.test(code)) {
    errors.code = 'Use 3 to 32 letters, digits or hyphens, starting with a letter or digit.';
  }
  if (name.length < 1 || name.length > 150) errors.name = 'Enter a name of up to 150 characters.';
  if (venue.length < 1 || venue.length > 150) errors.venue = 'Enter a venue of up to 150 characters.';
  if (!values.startsAt || Number.isNaN(Date.parse(values.startsAt))) {
    errors.startsAt = 'Enter a valid date and time.';
  }
  if (!PRICE_PATTERN.test(values.ticketPrice.trim())) {
    errors.ticketPrice = 'Use a non-negative amount with at most two decimals, such as 45.00.';
  }
  if (mode === 'create') {
    const seats = Number(values.availableSeats);
    const isWholeNumber = values.availableSeats.trim() !== '' && Number.isInteger(seats);
    if (!isWholeNumber || seats < 0 || seats > MAX_TOTAL_SEATS) {
      errors.availableSeats = `Enter a whole number from 0 to ${MAX_TOTAL_SEATS.toLocaleString('en-US')}.`;
    }
  }
  return errors;
}

export function toEventInput(values: EventFormValues): EventInput {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category,
    startsAt: new Date(values.startsAt).toISOString(),
    ticketPrice: values.ticketPrice.trim(),
  };
}
