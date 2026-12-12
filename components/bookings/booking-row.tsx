import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatDateTime, isPastEvent } from '@/lib/format';
import type { BookingItem } from '@/lib/types';

interface BookingRowProps {
  booking: BookingItem;
  onCancel: () => void;
}

// The API makes the final cancellation decision; this only hides an action that would certainly be refused.
export function BookingRow({ booking, onCancel }: BookingRowProps) {
  const cancelled = booking.status === 'CANCELLED';
  const canCancel = !cancelled && !isPastEvent(booking.event.startsAt);

  return (
    <li className="grid gap-6 py-8 md:grid-cols-[1fr_auto] md:items-start">
      <div className="min-w-0">
        <h2 className="font-display text-2xl leading-tight">{booking.event.name}</h2>
        <p className="mt-1 text-muted">{booking.event.venue}</p>

        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted">Event date</dt>
            <dd className="mt-1 font-medium">
              <time dateTime={booking.event.startsAt}>{formatDateTime(booking.event.startsAt)}</time>
            </dd>
          </div>
          <div>
            <dt className="text-muted">Tickets</dt>
            <dd className="mt-1 font-medium">{booking.tickets}</dd>
          </div>
          <div>
            <dt className="text-muted">Price per ticket</dt>
            <dd className="mt-1 font-medium">{booking.ticketPrice}</dd>
          </div>
          <div>
            <dt className="text-muted">Total</dt>
            <dd className="mt-1 font-medium">{booking.totalPrice}</dd>
          </div>
          <div>
            <dt className="text-muted">Booked</dt>
            <dd className="mt-1 font-medium">
              <time dateTime={booking.bookedAt}>{formatDateTime(booking.bookedAt)}</time>
            </dd>
          </div>
          {booking.cancelledAt ? (
            <div>
              <dt className="text-muted">Cancelled</dt>
              <dd className="mt-1 font-medium">
                <time dateTime={booking.cancelledAt}>{formatDateTime(booking.cancelledAt)}</time>
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="flex flex-col items-start gap-3 md:items-end">
        {cancelled ? (
          <StatusBadge tone="cancelled">Cancelled</StatusBadge>
        ) : (
          <StatusBadge tone="confirmed">Confirmed</StatusBadge>
        )}
        {canCancel ? (
          <Button variant="outline" onClick={onCancel} aria-label={`Cancel booking for ${booking.event.name}`}>
            Cancel booking
          </Button>
        ) : (
          <p className="max-w-56 text-sm text-muted md:text-right">
            {cancelled
              ? 'This booking has already been cancelled.'
              : 'Bookings cannot be cancelled after the event starts.'}
          </p>
        )}
      </div>
    </li>
  );
}
