'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { BookingPanel } from '@/components/events/booking-panel';
import { Button, buttonClass } from '@/components/ui/button';
import { StatePanel } from '@/components/ui/state-panel';
import { StatusBadge } from '@/components/ui/status-badge';
import { useSession } from '@/hooks/use-session';
import { ApiError, getEvent } from '@/lib/api';
import { CATEGORY_LABELS } from '@/lib/event-form';
import { describeAvailability, formatDateTime, isPastEvent } from '@/lib/format';
import type { EventItem } from '@/lib/types';

interface EventDetailProps {
  eventId: string;
}

export function EventDetail({ eventId }: EventDetailProps) {
  const { token } = useSession();
  const { data: event, error, mutate } = useSWR<EventItem, ApiError>(
    token ? (['event', eventId, token] as const) : null,
    ([, id, accessToken]: readonly ['event', string, string]) => getEvent(id, accessToken),
  );

  if (!token) return null;

  if (error?.status === 404) {
    return (
      <StatePanel
        title="This event could not be found"
        description="It may have been removed. Browse the current events to find another."
        action={
          <Link href="/events" className={buttonClass({ variant: 'primary' })}>
            Browse events
          </Link>
        }
      />
    );
  }
  if (error) {
    return (
      <StatePanel
        tone="error"
        title="We could not load this event"
        description={error.message}
        action={
          <Button variant="outline" onClick={() => mutate()}>
            Try again
          </Button>
        }
      />
    );
  }
  if (!event) return <EventDetailSkeleton />;

  const availability = describeAvailability(event.availableSeats);
  const started = isPastEvent(event.startsAt);

  return (
    <article className="grid gap-12 lg:grid-cols-[1.25fr_1fr]">
      <div className="min-w-0">
        <Link href="/events" className="text-sm font-semibold text-cobalt underline underline-offset-4">
          Back to events
        </Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">
          {CATEGORY_LABELS[event.category]}
        </p>
        <h1 className="mt-3 font-display text-5xl leading-[1.05] text-balance">{event.name}</h1>

        <dl className="mt-10 grid gap-6 border-y border-line py-8 sm:grid-cols-2">
          <DetailItem label="Venue" value={event.venue} />
          <DetailItem label="Category" value={CATEGORY_LABELS[event.category]} />
          <DetailItem
            label="Date and time"
            value={<time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>}
          />
          <DetailItem label="Ticket price" value={event.ticketPrice} />
          <DetailItem
            label="Availability"
            value={
              <StatusBadge tone={availability.tone}>{availability.label}</StatusBadge>
            }
          />
          <DetailItem label="Status" value={started ? 'Started' : 'Open for booking'} />
        </dl>

        <p className="mt-6 max-w-prose text-sm leading-relaxed text-muted">
          Dates and times are shown in your local time zone. Seat counts update after each booking or cancellation.
        </p>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <BookingPanel event={event} token={token} onBooked={() => mutate()} />
      </div>
    </article>
  );
}

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-medium">{value}</dd>
    </div>
  );
}

function EventDetailSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-12 lg:grid-cols-[1.25fr_1fr]">
      <span className="sr-only">Loading event</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="h-4 w-24 animate-pulse rounded-card bg-line" />
        <div className="h-12 w-3/4 animate-pulse rounded-card bg-line" />
        <div className="mt-6 h-40 w-full animate-pulse rounded-card bg-line" />
      </div>
      <div aria-hidden="true" className="h-72 animate-pulse rounded-card bg-line" />
    </div>
  );
}
