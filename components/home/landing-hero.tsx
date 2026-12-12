import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';

const bookingSteps = [
  {
    title: 'Find an event',
    text: 'Search by name or venue, then narrow results by category, date and price.',
  },
  {
    title: 'Choose your tickets',
    text: 'Pick the number of tickets you need. The total is calculated before you confirm.',
  },
  {
    title: 'Get a confirmed booking',
    text: 'A booking appears in My bookings only after the server has saved it.',
  },
];

export function LandingHero() {
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-14 md:grid-cols-[1.25fr_1fr] md:items-end md:pt-24">
      <div className="min-w-0">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cobalt">
          Concerts, conferences, sport and theatre
        </p>
        <h1 className="mt-5 font-display text-5xl leading-[1.02] text-balance md:text-7xl">
          Discover your next unforgettable moment.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          OFFSCRIPT lists upcoming events with live seat availability. Book the tickets you need and see the
          confirmed booking in your account.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/events" className={buttonClass({ variant: 'accent', size: 'lg' })}>
            Browse events
          </Link>
          <Link href="/register" className={buttonClass({ variant: 'outline', size: 'lg' })}>
            Create account
          </Link>
          <Link href="/login" className={buttonClass({ variant: 'ghost', size: 'lg' })}>
            Sign in
          </Link>
        </div>
      </div>

      <aside aria-labelledby="how-booking-heading" className="border-2 border-ink bg-surface p-6 md:p-8">
        <h2 id="how-booking-heading" className="font-display text-2xl">
          How booking works
        </h2>
        <ol className="mt-6 divide-y divide-line">
          {bookingSteps.map((step) => (
            <li key={step.title} className="py-4 first:pt-0 last:pb-0">
              <p className="font-semibold">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </aside>
    </section>
  );
}
