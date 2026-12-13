import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { EventsBrowser } from '@/components/events/events-browser';
import { RequireSession } from '@/components/session/require-session';
import { StatePanel } from '@/components/ui/state-panel';

export const metadata: Metadata = {
  title: 'Events',
};

export default function EventsPage() {
  return (
    <main id="main" className="mx-auto max-w-7xl px-5 pb-4 pt-5 md:pt-8">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-plum px-6 py-12 text-white shadow-[0_30px_80px_rgb(18_8_38/0.28)] md:rounded-[2.5rem] md:px-12 md:py-16">
        <Image
          src="/images/guitar-live.jpg"
          alt="A guitarist performing under purple stage lights"
          fill
          priority
          sizes="(min-width: 1280px) 1280px, 100vw"
          className="-z-20 object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(12_4_34/0.96)_0%,rgb(44_16_101/0.86)_48%,rgb(109_40_217/0.22)_100%)]"
        />
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-lilac">Live seat availability</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">Explore Amazing Events</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/78 md:text-lg">
          Concerts · Sports · Tech · Arts · Comedy. Search, filter and book tickets for events that have not started
          yet.
        </p>
      </header>

      <div className="mt-8">
        <RequireSession>
          <Suspense fallback={<StatePanel title="Loading events" description="One moment while we prepare the listings." />}>
            <EventsBrowser />
          </Suspense>
        </RequireSession>
      </div>
    </main>
  );
}
