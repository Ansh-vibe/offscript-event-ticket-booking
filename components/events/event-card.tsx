import Link from 'next/link';
import { StatusBadge } from '@/components/ui/status-badge';
import { CATEGORY_LABELS } from '@/lib/event-form';
import { describeAvailability, formatDateTime } from '@/lib/format';
import type { EventItem } from '@/lib/types';

interface EventCardProps {
  event: EventItem;
}

// The title link's pseudo-element covers the whole card, so the entire card is one link target
// while the card keeps its own structure for screen readers.
export function EventCard({ event }: EventCardProps) {
  const availability = describeAvailability(event.availableSeats);

  return (
    <article className="relative flex h-full flex-col gap-5 border border-line bg-surface p-6 transition-colors duration-200 hover:border-ink focus-within:border-ink">
      <header className="flex items-start justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">
          {CATEGORY_LABELS[event.category]}
        </p>
        <StatusBadge tone={availability.tone}>{availability.label}</StatusBadge>
      </header>

      <div>
        <h3 className="font-display text-2xl leading-tight">
          <Link href={`/events/${event.id}`} className="after:absolute after:inset-0 after:content-['']">
            {event.name}
          </Link>
        </h3>
        <p className="mt-2 text-muted">{event.venue}</p>
      </div>

      <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
        <div>
          <dt className="text-muted">Starts</dt>
          <dd className="mt-1 font-medium">
            <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Ticket price</dt>
          <dd className="mt-1 font-medium">{event.ticketPrice}</dd>
        </div>
      </dl>
    </article>
  );
}
