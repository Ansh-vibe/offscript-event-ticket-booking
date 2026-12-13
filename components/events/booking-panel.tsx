'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button, buttonClass } from '@/components/ui/button';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  MinusIcon,
  PinIcon,
  PlusIcon,
  TicketIcon,
} from '@/components/ui/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { ApiError, bookTickets } from '@/lib/api';
import { MAX_TICKETS_PER_BOOKING } from '@/lib/booking-rules';
import { visualForEvent } from '@/lib/event-visuals';
import { formatDateTime, isPastEvent } from '@/lib/format';
import { calculateTotal, formatMoney } from '@/lib/money';
import type { BookingItem, EventItem } from '@/lib/types';

interface BookingPanelProps {
  event: EventItem;
  token: string;
  onBooked: () => void;
}

type Step = 'select' | 'review' | 'confirmed';

const STEP_LABELS: { key: Step; label: string }[] = [
  { key: 'select', label: 'Details' },
  { key: 'review', label: 'Review' },
  { key: 'confirmed', label: 'Confirmation' },
];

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
  const maxQuantity = Math.min(MAX_TICKETS_PER_BOOKING, event.availableSeats);
  const visual = visualForEvent(event);
  const activeStepIndex = STEP_LABELS.findIndex((item) => item.key === step);

  function changeQuantity(next: number) {
    if (!Number.isFinite(next)) return;
    setQuantityInput(String(Math.max(1, Math.min(maxQuantity || 1, next))));
  }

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
      className="card-shadow relative overflow-hidden rounded-[2rem] border border-line bg-white p-6 md:p-8"
    >
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-lavender" />
      <div className="relative">
        <ol aria-label="Booking progress" className="flex items-center">
          {STEP_LABELS.map((item, index) => {
            const complete = index < activeStepIndex;
            const active = index === activeStepIndex;
            return (
              <li key={item.key} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center gap-2">
                  <span
                    aria-current={active ? 'step' : undefined}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${
                      complete || active ? 'btn-gradient text-white' : 'bg-lavender text-muted'
                    }`}
                  >
                    {complete ? <CheckIcon className="h-4 w-4" /> : index + 1}
                  </span>
                  <span className={`text-xs font-semibold ${active ? 'text-violet' : 'text-muted'}`}>{item.label}</span>
                </div>
                {index < STEP_LABELS.length - 1 ? (
                  <span aria-hidden="true" className={`mx-3 mb-6 h-0.5 flex-1 rounded-full ${complete ? 'bg-violet' : 'bg-line'}`} />
                ) : null}
              </li>
            );
          })}
        </ol>

        <h2 id="booking-heading" className="mt-7 text-3xl font-extrabold">
          {step === 'review' ? 'Review Your Booking' : step === 'confirmed' ? 'Booking Confirmed!' : 'Book tickets'}
        </h2>

        {bookingClosed && step === 'select' ? (
          <div className="mt-7 text-center">
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-[2rem] bg-lavender text-violet">
              <TicketIcon className="h-16 w-16 -rotate-12" />
              <span className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full bg-danger text-xl font-bold text-white shadow-lg">
                ×
              </span>
            </div>
            <h3 className="mt-6 text-2xl font-extrabold">{started ? 'Event Started' : 'Event Sold Out'}</h3>
            <p className="mx-auto mt-2 max-w-sm leading-relaxed text-muted">
              {started
                ? 'Bookings close when an event starts, so this event can no longer be booked.'
                : 'Sorry, this event is no longer available.'}
            </p>
            <Link href="/events" className={`${buttonClass({ variant: 'primary', size: 'lg' })} mt-7`}>
              Browse More Events
            </Link>
          </div>
        ) : step === 'confirmed' && booking ? (
          <div className="confetti-field mt-4 rounded-[1.75rem] px-2 py-5 text-center">
            <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-success text-white shadow-[0_20px_45px_rgb(22_163_74/0.32)]">
              <CheckIcon className="h-12 w-12" />
            </span>
            <p className="mt-6 text-muted">Your tickets have been booked successfully.</p>
            <div className="mx-auto mt-6 max-w-sm rounded-3xl bg-lavender/80 px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Booking ID</p>
              <p className="mt-1 break-all font-mono text-sm font-bold text-violet-dark">#{booking.id}</p>
            </div>

            <dl className="mt-7 grid gap-4 text-left text-sm sm:grid-cols-2">
              <div className="rounded-3xl border border-line bg-white/90 p-4">
                <dt className="text-muted">Event</dt>
                <dd className="mt-1 font-bold">{booking.event.name}</dd>
              </div>
              <div className="rounded-3xl border border-line bg-white/90 p-4">
                <dt className="text-muted">Tickets</dt>
                <dd className="mt-1 font-bold">{booking.tickets}</dd>
              </div>
              <div className="rounded-3xl border border-line bg-white/90 p-4">
                <dt className="text-muted">Price per ticket</dt>
                <dd className="mt-1 font-bold">{formatMoney(booking.ticketPrice)}</dd>
              </div>
              <div className="rounded-3xl border border-line bg-white/90 p-4">
                <dt className="text-muted">Total</dt>
                <dd className="mt-1 text-2xl font-extrabold">{formatMoney(booking.totalPrice)}</dd>
              </div>
              <div className="rounded-3xl border border-line bg-white/90 p-4">
                <dt className="text-muted">Status</dt>
                <dd className="mt-2">
                  <StatusBadge tone="confirmed">Confirmed</StatusBadge>
                </dd>
              </div>
              <div className="rounded-3xl border border-line bg-white/90 p-4">
                <dt className="text-muted">Booked</dt>
                <dd className="mt-1 font-bold">
                  <time dateTime={booking.bookedAt}>{formatDateTime(booking.bookedAt)}</time>
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/bookings" className={buttonClass({ variant: 'primary', size: 'lg' })}>
                View My Bookings
              </Link>
              <Link href="/events" className={buttonClass({ variant: 'outline', size: 'lg' })}>
                Go to Events
              </Link>
              <Button variant="ghost" onClick={startAnotherBooking}>
                Book more tickets
              </Button>
            </div>
          </div>
        ) : step === 'review' ? (
          <div className="mt-6 flex flex-col gap-6">
            <div className="flex gap-4 rounded-[1.75rem] border border-line bg-lavender/45 p-4">
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-3xl bg-plum">
                <Image src={visual.src} alt={visual.alt} fill sizes="112px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold leading-snug">{event.name}</h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                  <CalendarIcon className="h-4 w-4 shrink-0 text-violet" />
                  <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                  <PinIcon className="h-4 w-4 shrink-0 text-violet" />
                  {event.venue}
                </p>
              </div>
            </div>

            <dl className="space-y-4 rounded-[1.75rem] border border-line p-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">
                  Tickets ({quantity}) · {formatMoney(event.ticketPrice)} each
                </dt>
                <dd className="font-bold">{estimatedTotal ? formatMoney(estimatedTotal) : '-'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-dashed border-line pt-4">
                <dt className="font-bold">Total Amount</dt>
                <dd className="text-3xl font-extrabold">{estimatedTotal ? formatMoney(estimatedTotal) : '-'}</dd>
              </div>
            </dl>

            <p className="text-sm leading-relaxed text-muted">
              You are booking <strong className="text-ink">{quantity}</strong> {quantity === 1 ? 'ticket' : 'tickets'} for{' '}
              <strong className="text-ink">{event.name}</strong>. The final total is confirmed by the server when your
              booking is saved.
            </p>
            {submitError ? <Alert tone="error">{submitError}</Alert> : null}
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="lg" onClick={() => setStep('select')} disabled={pending} className="flex-1">
                ← Back
              </Button>
              <Button variant="accent" size="lg" onClick={handleConfirm} disabled={pending} className="flex-[2]">
                {pending ? 'Confirming booking...' : 'Confirm booking'}
                {!pending ? <ArrowRightIcon className="h-5 w-5" /> : null}
              </Button>
            </div>
            <Button variant="ghost" onClick={() => setStep('select')} disabled={pending} className="self-center">
              Change quantity
            </Button>
          </div>
        ) : (
          <form noValidate onSubmit={handleReview} className="mt-6 flex flex-col gap-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-extrabold tracking-tight">{formatMoney(event.ticketPrice)}</p>
                <p className="mt-1 text-sm text-muted">per ticket</p>
              </div>
              <StatusBadge tone={event.availableSeats <= 5 ? 'low' : 'available'}>
                {event.availableSeats} seats available
              </StatusBadge>
            </div>

            <div>
              <label htmlFor="ticket-quantity" className="text-sm font-bold">
                Number of tickets
              </label>
              <div className="mt-2 flex items-center justify-between rounded-full border border-line bg-lavender/45 p-1.5">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  onClick={() => changeQuantity((Number(quantityInput) || 1) - 1)}
                  disabled={bookingClosed || Number(quantityInput) <= 1}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-violet shadow-sm transition hover:bg-lavender disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <MinusIcon className="h-5 w-5" />
                </button>
                <input
                  id="ticket-quantity"
                  name="tickets"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maxQuantity}
                  step={1}
                  value={quantityInput}
                  onChange={(changeEvent) => setQuantityInput(changeEvent.target.value)}
                  aria-invalid={quantityError ? true : undefined}
                  aria-describedby={quantityError ? 'ticket-quantity-error' : 'ticket-quantity-hint'}
                  disabled={bookingClosed}
                  className="w-20 bg-transparent text-center text-2xl font-extrabold outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase tickets"
                  onClick={() => changeQuantity((Number(quantityInput) || 0) + 1)}
                  disabled={bookingClosed || Number(quantityInput) >= maxQuantity}
                  className="btn-gradient flex h-11 w-11 items-center justify-center rounded-full text-white transition disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <PlusIcon className="h-5 w-5" />
                </button>
              </div>
              {quantityError ? (
                <p id="ticket-quantity-error" className="mt-2 text-sm font-medium text-danger">
                  {quantityError}
                </p>
              ) : (
                <p id="ticket-quantity-hint" className="mt-2 text-sm text-muted">
                  Up to {maxQuantity} per order.
                </p>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-4 rounded-[1.75rem] bg-lavender/55 p-5 text-sm">
              <div>
                <dt className="text-muted">Price per ticket</dt>
                <dd className="mt-1 font-bold">{formatMoney(event.ticketPrice)}</dd>
              </div>
              <div className="text-right">
                <dt className="text-muted">Estimated total</dt>
                <dd className="mt-1 text-3xl font-extrabold" aria-live="polite">
                  {estimatedTotal ? formatMoney(estimatedTotal) : '-'}
                </dd>
              </div>
            </dl>

            <Button type="submit" variant="accent" size="lg" disabled={bookingClosed || quantityError !== null} className="w-full">
              <TicketIcon className="h-5 w-5" />
              Review booking
              <ArrowRightIcon className="h-5 w-5" />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
