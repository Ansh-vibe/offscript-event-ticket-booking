'use client';

import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { ApiError, addSeats } from '@/lib/api';
import { MAX_SEATS_PER_ADD } from '@/lib/event-form';
import type { EventItem } from '@/lib/types';

interface AddSeatsFormProps {
  event: EventItem;
  token: string;
  onAdded: (event: EventItem) => void;
}

function validateSeatCount(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return 'Enter a whole number of seats.';
  const seats = Number(trimmed);
  if (seats < 1 || seats > MAX_SEATS_PER_ADD) {
    return `Enter between 1 and ${MAX_SEATS_PER_ADD.toLocaleString('en-US')} seats.`;
  }
  return null;
}

export function AddSeatsForm({ event, token, onAdded }: AddSeatsFormProps) {
  const [seatsInput, setSeatsInput] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    if (pending) return;

    const validation = validateSeatCount(seatsInput);
    setFieldError(validation);
    setRequestError(null);
    if (validation) return;

    setPending(true);
    try {
      const updated = await addSeats(event.id, Number(seatsInput.trim()), token);
      setSeatsInput('');
      onAdded(updated);
    } catch (error) {
      setRequestError(error instanceof ApiError ? error.message : 'The seats could not be added. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="add-seats-heading" className="mt-8 rounded-[1.75rem] border border-line bg-lavender/45 p-5">
      <h3 id="add-seats-heading" className="text-xl font-extrabold">
        Add seats
      </h3>
      <p className="mt-1 text-sm text-muted">
        {event.availableSeats} {event.availableSeats === 1 ? 'seat is' : 'seats are'} currently available.
      </p>

      {requestError ? (
        <div className="mt-4">
          <Alert tone="error">{requestError}</Alert>
        </div>
      ) : null}

      <form noValidate onSubmit={handleSubmit} aria-busy={pending} className="mt-5 flex flex-wrap items-end gap-4">
        <div className="min-w-40 flex-1">
          <TextField
            label="Seats to add"
            name="seats"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_SEATS_PER_ADD}
            step={1}
            value={seatsInput}
            onChange={(changeEvent) => setSeatsInput(changeEvent.target.value)}
            error={fieldError ?? undefined}
            hint={`Between 1 and ${MAX_SEATS_PER_ADD.toLocaleString('en-US')} per request.`}
          />
        </div>
        <Button type="submit" variant="primary" size="lg" disabled={pending}>
          {pending ? 'Adding...' : 'Add seats'}
        </Button>
      </form>
    </section>
  );
}
