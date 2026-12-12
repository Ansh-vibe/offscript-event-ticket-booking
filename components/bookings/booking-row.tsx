import Image from 'next/image';
import Link from 'next/link';
import { Button, buttonClass } from '@/components/ui/button';
import { ArrowRightIcon, CalendarIcon, PinIcon } from '@/components/ui/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { visualForEvent } from '@/lib/event-visuals';
import { formatDateTime, isPastEvent } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import type { BookingItem } from '@/lib/types';

interface BookingRowProps {
  booking: BookingItem;
  onCancel: () => void;
}

// The API makes the final cancellation decision; this only hides an action that would certainly be refused.
export function BookingRow({ booking, onCancel }: BookingRowProps) {
  const cancelled = booking.status === 'CANCELLED';
  const canCancel = !cancelled && !isPastEvent(booking.event.startsAt);
  const visual = visualForEvent(booking.event);

  return (
    <li className="card-shadow card-lift overflow-hidden rounded-[1.75rem] border border-line bg-white">
      <div className="grid gap-0 md:grid-cols-[220px_1fr]">
        <div className="relative min-h-44 overflow-hidden bg-plum md:min-h-full">
          <Image src={visual.src} alt={visual.alt} fill sizes="(min-width: 768px) 220px, 100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/65 to-transparent" />
          <span className="absolute bottom-4 left-4 rounded-full bg-white/92 px-3 py-1.5 text-xs font-extrabold text-violet-dark backdrop-blur">
            {booking.event.code}
          </span>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold leading-tight">{booking.event.name}</h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                <CalendarIcon className="h-4 w-4 shrink-0 text-violet" />
                <time dateTime={booking.event.startsAt}>{formatDateTime(booking.event.startsAt)}</time>
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                <PinIcon className="h-4 w-4 shrink-0 text-violet" />
                {booking.event.venue}
              </p>
            </div>
            {cancelled ? (
              <StatusBadge tone="cancelled">Cancelled</StatusBadge>
            ) : (
              <StatusBadge tone="confirmed">Confirmed</StatusBadge>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-3xl bg-lavender/55 p-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-muted">Tickets</dt>
              <dd className="mt-1 font-extrabold">{booking.tickets}</dd>
            </div>
            <div>
              <dt className="text-muted">Price per ticket</dt>
              <dd className="mt-1 font-extrabold">{formatMoney(booking.ticketPrice)}</dd>
            </div>
            <div>
              <dt className="text-muted">Total</dt>
              <dd className="mt-1 font-extrabold text-violet-dark">{formatMoney(booking.totalPrice)}</dd>
            </div>
            <div>
              <dt className="text-muted">Booked</dt>
              <dd className="mt-1 font-semibold">
                <time dateTime={booking.bookedAt}>{formatDateTime(booking.bookedAt)}</time>
              </dd>
            </div>
            {booking.cancelledAt ? (
              <div>
                <dt className="text-muted">Cancelled</dt>
                <dd className="mt-1 font-semibold">
                  <time dateTime={booking.cancelledAt}>{formatDateTime(booking.cancelledAt)}</time>
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {canCancel ? (
              <Button
                variant="outline"
                onClick={onCancel}
                aria-label={`Cancel booking for ${booking.event.name}`}
                className="border-red-200 text-danger hover:border-danger hover:bg-red-50"
              >
                Cancel Booking
              </Button>
            ) : (
              <p className="max-w-md text-sm text-muted">
                {cancelled
                  ? 'This booking has already been cancelled.'
                  : 'Bookings cannot be cancelled after the event starts.'}
              </p>
            )}
            <Link href={`/events/${booking.event.id}`} className={buttonClass({ variant: 'outline' })}>
              View Details
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}
