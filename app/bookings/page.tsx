import type { Metadata } from 'next';
import { BookingsList } from '@/components/bookings/bookings-list';
import { RequireSession } from '@/components/session/require-session';

export const metadata: Metadata = {
  title: 'My bookings',
};

export default function BookingsPage() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl md:text-6xl">My bookings</h1>
        <p className="mt-4 text-lg text-muted">
          Every booking shows the price and total recorded when you booked. Bookings can be cancelled until the event starts.
        </p>
      </header>
      <div className="mt-12">
        <RequireSession>
          <BookingsList />
        </RequireSession>
      </div>
    </main>
  );
}
