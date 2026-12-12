import type { Metadata } from 'next';
import { EventsBrowser } from '@/components/events/events-browser';
import { RequireSession } from '@/components/session/require-session';

export const metadata: Metadata = {
  title: 'Events',
};

export default function EventsPage() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl md:text-6xl">Upcoming events</h1>
        <p className="mt-4 text-lg text-muted">
          Search, filter and book tickets for events that have not started yet.
        </p>
      </header>
      <div className="mt-12">
        <RequireSession>
          <EventsBrowser />
        </RequireSession>
      </div>
    </main>
  );
}
