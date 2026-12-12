'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { Button, buttonClass } from '@/components/ui/button';
import { EventGridSkeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { EventCard } from '@/components/events/event-card';
import { useSession } from '@/hooks/use-session';
import { ApiError, searchEvents } from '@/lib/api';
import type { EventPage } from '@/lib/types';

const FEATURED_COUNT = 3;

export function FeaturedEvents() {
  const { ready, token } = useSession();
  const { data, error, isLoading, mutate } = useSWR<EventPage, ApiError>(
    token ? (['featured-events', token] as const) : null,
    ([, accessToken]: readonly ['featured-events', string]) => searchEvents({ sort: 'startsAt', order: 'asc', pageSize: FEATURED_COUNT }, accessToken),
  );

  function renderContent() {
    if (!ready) return null;
    if (!token) {
      return (
        <StatePanel
          title="Sign in to see upcoming events"
          description="Event listings and ticket booking are available to signed-in accounts."
          action={
            <Link href="/login?next=/events" className={buttonClass({ variant: 'primary' })}>
              Sign in
            </Link>
          }
        />
      );
    }
    if (error) {
      return (
        <StatePanel
          tone="error"
          title="Events are unavailable right now"
          description={error.message}
          action={
            <Button variant="outline" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      );
    }
    if (isLoading || !data) return <EventGridSkeleton count={FEATURED_COUNT} />;
    if (data.data.length === 0) {
      return (
        <StatePanel
          title="No upcoming events yet"
          description="New events appear here as soon as they are published."
        />
      );
    }
    return (
      <ul className="grid gap-6 md:grid-cols-3">
        {data.data.map((event) => (
          <li key={event.id}>
            <EventCard event={event} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-labelledby="featured-heading" className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="featured-heading" className="font-display text-3xl">
            Coming up
          </h2>
          <Link href="/events" className="font-semibold text-cobalt underline underline-offset-4">
            All events
          </Link>
        </div>
        <div className="mt-10">{renderContent()}</div>
      </div>
    </section>
  );
}
