import type { Metadata } from 'next';
import { BookingsList } from '@/components/bookings/bookings-list';
import { RequireSession } from '@/components/session/require-session';
import { TicketIcon } from '@/components/ui/icons';

export const metadata: Metadata = {
  title: 'My bookings',
};

export default function BookingsPage() {
  return (
    <main id="main" className="mx-auto max-w-7xl px-5 py-10 md:py-14">
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet">Your tickets</p>
          <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">My Bookings</h1>
          <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">
            Manage your event bookings. Every booking shows the price and total recorded when you booked, and bookings
            can be cancelled until the event starts.
          </p>
        </div>
        <span aria-hidden="true" className="btn-gradient flex h-16 w-16 -rotate-6 items-center justify-center rounded-[1.5rem] text-white">
          <TicketIcon className="h-9 w-9" />
        </span>
      </header>
      <div className="mt-10">
        <RequireSession>
          <BookingsList />
        </RequireSession>
      </div>
    </main>
  );
}
