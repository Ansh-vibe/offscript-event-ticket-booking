export type AvailabilityTone = 'available' | 'low' | 'sold-out';

const eventDateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function formatDateTime(isoDate: string): string {
  return eventDateTimeFormatter.format(new Date(isoDate));
}

export function isPastEvent(startsAt: string, now: number = Date.now()): boolean {
  return new Date(startsAt).getTime() <= now;
}

export function describeAvailability(seats: number): { label: string; tone: AvailabilityTone } {
  if (seats <= 0) return { label: 'Sold out', tone: 'sold-out' };
  if (seats <= 5) return { label: `Only ${seats} left`, tone: 'low' };
  return { label: `${seats} seats available`, tone: 'available' };
}


const badgeWeekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const badgeMonthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' });

export function formatDateBadge(isoDate: string): { weekday: string; day: string; month: string } {
  const date = new Date(isoDate);
  return {
    weekday: badgeWeekdayFormatter.format(date).toUpperCase(),
    day: String(date.getDate()),
    month: badgeMonthFormatter.format(date).toUpperCase(),
  };
}
