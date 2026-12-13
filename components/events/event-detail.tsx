'use client';

import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import { BookingPanel } from '@/components/events/booking-panel';
import { Button, buttonClass } from '@/components/ui/button';
import { ArrowRightIcon, CalendarIcon, HeartIcon, PinIcon, TicketIcon } from '@/components/ui/icons';
import { StatePanel } from '@/components/ui/state-panel';
import { StatusBadge } from '@/components/ui/status-badge';
import { useSession } from '@/hooks/use-session';
import { ApiError, getEvent } from '@/lib/api';
import { CATEGORY_LABELS } from '@/lib/event-form';
import { visualForEvent } from '@/lib/event-visuals';
import { describeAvailability, formatDateTime, isPastEvent } from '@/lib/format';
import { formatMoney } from '@/lib/money';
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
  const visual = visualForEvent(event);

  return (
    <article className="animate-rise">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-violet-dark shadow-sm transition hover:bg-lavender"
      >
        <span aria-hidden="true">←</span> Back
      </Link>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.18fr_0.82fr]">
        <section className="card-shadow overflow-hidden rounded-[2rem] border border-line bg-white">
          <div className="relative h-[320px] overflow-hidden bg-plum sm:h-[430px]">
            <Image src={visual.src} alt={visual.alt} fill priority sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/80 via-transparent to-plum/10" />
            <div className="absolute left-5 top-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/92 px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-violet-dark backdrop-blur">
                {CATEGORY_LABELS[event.category]}
              </span>
              <StatusBadge tone={availability.tone}>{availability.label}</StatusBadge>
            </div>
            <span aria-hidden="true" className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/18 text-white backdrop-blur">
              <HeartIcon className="h-5 w-5" />
            </span>
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-sm font-semibold text-lilac">{event.code}</p>
              <h1 className="mt-1 max-w-3xl text-4xl font-extrabold leading-tight text-balance sm:text-5xl">{event.name}</h1>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-lavender/70 p-4">
                <CalendarIcon className="h-6 w-6 text-violet" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">Date and time</p>
                <p className="mt-1 font-semibold leading-snug">
                  <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
                </p>
              </div>
              <div className="rounded-3xl bg-lavender/70 p-4">
                <PinIcon className="h-6 w-6 text-violet" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">Venue</p>
                <p className="mt-1 font-semibold leading-snug">{event.venue}</p>
              </div>
              <div className="rounded-3xl bg-lavender/70 p-4">
                <TicketIcon className="h-6 w-6 text-violet" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">Ticket price</p>
                <p className="mt-1 text-xl font-extrabold">{formatMoney(event.ticketPrice)}</p>
                <p className="text-sm text-muted">per ticket</p>
              </div>
            </div>

            <dl className="mt-7 grid gap-5 border-t border-line pt-7 sm:grid-cols-2">
              <DetailItem label="Category" value={CATEGORY_LABELS[event.category]} />
              <DetailItem label="Availability" value={<StatusBadge tone={availability.tone}>{availability.label}</StatusBadge>} />
              <DetailItem label="Status" value={started ? 'Started' : 'Open for booking'} />
              <DetailItem label="Event code" value={event.code} />
            </dl>

            <p className="mt-7 max-w-prose text-sm leading-relaxed text-muted">
              Dates and times are shown in your local time zone. Seat counts update after each booking or cancellation,
              and the server confirms the final total when your booking is saved.
            </p>

            <Link href="/events" className="mt-6 inline-flex items-center gap-2 font-bold text-violet hover:text-violet-dark">
              Browse more events <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <div className="lg:sticky lg:top-28">
          <BookingPanel event={event} token={token} onBooked={() => mutate()} />
        </div>
      </div>
    </article>
  );
}

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  );
}

function EventDetailSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr]">
      <span className="sr-only">Loading event</span>
      <div aria-hidden="true" className="card-shadow overflow-hidden rounded-[2rem] border border-line bg-white">
        <div className="h-[430px] animate-pulse bg-lilac/50" />
        <div className="space-y-4 p-8">
          <div className="h-8 w-2/3 animate-pulse rounded-2xl bg-lavender" />
          <div className="h-5 w-1/2 animate-pulse rounded-2xl bg-lavender" />
        </div>
      </div>
      <div aria-hidden="true" className="h-96 animate-pulse rounded-[2rem] bg-lavender" />
    </div>
  );
}
