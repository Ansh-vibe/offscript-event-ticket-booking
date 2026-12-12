'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button, buttonClass } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { StatusBadge } from '@/components/ui/status-badge';
import { ApiError, bookTickets } from '@/lib/api';
import { MAX_TICKETS_PER_BOOKING } from '@/lib/booking-rules';
import { formatDateTime, isPastEvent } from '@/lib/format';
import { calculateTotal } from '@/lib/money';
import type { BookingItem, EventItem } from '@/lib/types';

interface BookingPanelProps {
  event: EventItem;
  token: string;
  onBooked: () => void;
}

type Step = 'select' | 'review' | 'confirmed';

function validateQuantity(raw: string, event: EventItem): string | null {
  const trimmed = raw.trim();
  if (trimmed === '') return 'Choose how many tickets you need.';
  if (!/^\d+$/.test(trimmed)) return 'Enter a whole number of tickets.';
  const quantity = Number(trimmed);
  if (quantity < 1) return 'Choose at least one ticket.';
  if (quantity > event.availableSeats) {
    return `Only ${event.availableSeats} ${event.availableSeats === 1 ? 'seat is' : 'seats are'} left.`;
  }
  if (quantity > MAX_TICKETS_PER_BOOKING) {
    return `You can book up to ${MAX_TICKETS_PER_BOOKING} tickets per order.`;
  }
  return null;
}

function describeBookingError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) return `${error.message} The seat count has been refreshed.`;
    return error.message;
  }
  return 'Your booking was not saved. Check your connection and try again.';
}

// Pre-submit checks are a convenience. The API re-checks event time and inventory inside a transaction.
export function BookingPanel({ event, token, onBooked }: BookingPanelProps) {
  const [quantityInput, setQuantityInput] = useState('1');
  const [step, setStep] = useState<Step>('select');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const submittingRef = useRef(false);

  const started = isPastEvent(event.startsAt);
  const soldOut = event.availableSeats <= 0;
  const bookingClosed = started || soldOut;
  const quantityError = validateQuantity(quantityInput, event);
  const quantity = Number(quantityInput);
  const estimatedTotal = quantityError ? null : calculateTotal(event.ticketPrice, quantity);

  function handleReview(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    if (quantityError || bookingClosed) return;
    setSubmitError(null);
    setStep('review');
  }

  async function handleConfirm() {
    // A ref blocks repeated clicks that land before React re-renders with the disabled state.
    if (submittingRef.current) return;
    submittingRef.current = true;
    setPending(true);
    setSubmitError(null);
    try {
      const confirmed = await bookTickets(event.id, quantity, token);
      setBooking(confirmed);
      setStep('confirmed');
      onBooked();
    } catch (error) {
      setSubmitError(describeBookingError(error));
      onBooked();
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  function startAnotherBooking() {
    setBooking(null);
    setQuantityInput('1');
    setSubmitError(null);
    setStep('select');
  }

  return (
    <section
      aria-labelledby="booking-heading"
      aria-busy={pending}
      className="border border-ink bg-surface p-6 md:p-8"
    >
      <h2 id="booking-heading" className="font-display text-2xl">
        Book tickets
      </h2>

      {started ? (
        <div className="mt-5">
          <Alert tone="info" title="This event has started">
            Bookings close when an event starts, so this event can no longer be booked.
          </Alert>
        </div>
      ) : soldOut ? (
        <div className="mt-5">
          <Alert tone="error" title="Sold out">
            No seats are left for this event.
          </Alert>
        </div>
      ) : null}

      {step === 'confirmed' && booking ? (
        <div className="mt-6 flex flex-col gap-6">
          <Alert tone="success" title="Booking confirmed">
            The server has saved this booking.
          </Alert>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Event</dt>
              <dd className="mt-1 font-medium">{booking.event.name}</dd>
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
              <dd className="mt-1 font-display text-3xl">{booking.totalPrice}</dd>
            </div>
            <div>
              <dt className="text-muted">Status</dt>
              <dd className="mt-1">
                <StatusBadge tone="confirmed">Confirmed</StatusBadge>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Booked</dt>
              <dd className="mt-1 font-medium">
                <time dateTime={booking.bookedAt}>{formatDateTime(booking.bookedAt)}</time>
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link href="/bookings" className={buttonClass({ variant: 'primary' })}>
              View my bookings
            </Link>
            <Button variant="ghost" onClick={startAnotherBooking}>
              Book more tickets
            </Button>
          </div>
        </div>
      ) : step === 'review' ? (
        <div className="mt-6 flex flex-col gap-6">
          <p className="text-lg leading-relaxed">
            You are booking <strong>{quantity}</strong> {quantity === 1 ? 'ticket' : 'tickets'} for{' '}
            <strong>{event.name}</strong>.
          </p>
          <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
            <div>
              <dt className="text-muted">Price per ticket</dt>
              <dd className="mt-1 font-medium">{event.ticketPrice}</dd>
            </div>
            <div>
              <dt className="text-muted">Estimated total</dt>
              <dd className="mt-1 font-display text-3xl">{estimatedTotal ?? '-'}</dd>
            </div>
          </dl>
          <p className="text-sm text-muted">
            The final total is confirmed by the server when your booking is saved.
          </p>
          {submitError ? <Alert tone="error">{submitError}</Alert> : null}
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" size="lg" onClick={handleConfirm} disabled={pending}>
              {pending ? 'Confirming booking...' : 'Confirm booking'}
            </Button>
            <Button variant="ghost" onClick={() => setStep('select')} disabled={pending}>
              Change quantity
            </Button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={handleReview} className="mt-6 flex flex-col gap-6">
          <TextField
            label="Number of tickets"
            name="tickets"
            type="number"
            inputMode="numeric"
            min={1}
            max={Math.min(MAX_TICKETS_PER_BOOKING, event.availableSeats)}
            step={1}
            value={quantityInput}
            onChange={(changeEvent) => setQuantityInput(changeEvent.target.value)}
            error={bookingClosed ? undefined : quantityError ?? undefined}
            hint={bookingClosed ? undefined : `Up to ${Math.min(MAX_TICKETS_PER_BOOKING, event.availableSeats)} per order.`}
            disabled={bookingClosed}
          />

          <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
            <div>
              <dt className="text-muted">Price per ticket</dt>
              <dd className="mt-1 font-medium">{event.ticketPrice}</dd>
            </div>
            <div>
              <dt className="text-muted">Estimated total</dt>
              <dd className="mt-1 font-display text-3xl" aria-live="polite">
                {estimatedTotal ?? '-'}
              </dd>
            </div>
          </dl>

          <Button type="submit" variant="accent" size="lg" disabled={bookingClosed || quantityError !== null}>
            Review booking
          </Button>
        </form>
      )}
    </section>
  );
}
