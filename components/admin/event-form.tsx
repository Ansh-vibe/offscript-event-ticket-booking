'use client';

import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SelectField, TextField } from '@/components/ui/field';
import { ApiError, createEvent, updateEvent } from '@/lib/api';
import {
  EVENT_CATEGORY_OPTIONS,
  emptyEventFormValues,
  eventToFormValues,
  toEventInput,
  validateEventForm,
  type EventFormErrors,
  type EventFormValues,
} from '@/lib/event-form';
import type { EventItem } from '@/lib/types';

interface EventFormProps {
  mode: 'create' | 'edit';
  initial?: EventItem;
  token: string;
  onSaved: (event: EventItem, mode: 'create' | 'edit') => void;
}

const FORM_FIELDS: readonly (keyof EventFormValues)[] = [
  'code',
  'name',
  'venue',
  'category',
  'startsAt',
  'ticketPrice',
  'availableSeats',
];

// The form is keyed by the selected event in the parent, so switching events resets its state.
export function EventForm({ mode, initial, token, onSaved }: EventFormProps) {
  const [values, setValues] = useState<EventFormValues>(() =>
    mode === 'edit' && initial ? eventToFormValues(initial) : emptyEventFormValues(),
  );
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function updateField(field: keyof EventFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function applyApiError(error: unknown) {
    if (!(error instanceof ApiError)) {
      setFormError('Something went wrong. Try again.');
      return;
    }
    if (error.code === 'DUPLICATE_EVENT_CODE') {
      setErrors({ code: 'Another event already uses this code. Choose a different code.' });
      return;
    }
    if (error.code === 'VALIDATION_ERROR' && Array.isArray(error.details)) {
      const fieldErrors: EventFormErrors = {};
      for (const detail of error.details as { path?: string; message?: string }[]) {
        const field = FORM_FIELDS.find((candidate) => candidate === detail.path);
        if (field && detail.message) fieldErrors[field] = detail.message;
      }
      setErrors(fieldErrors);
      setFormError('Check the highlighted fields and try again.');
      return;
    }
    setFormError(error.message);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const validation = validateEventForm(values, mode);
    setErrors(validation);
    setFormError(null);
    if (Object.keys(validation).length > 0) return;

    setPending(true);
    try {
      const input = toEventInput(values);
      let saved: EventItem;
      if (mode === 'create') {
        saved = await createEvent({ ...input, availableSeats: Number(values.availableSeats) }, token);
        setValues(emptyEventFormValues());
      } else if (initial) {
        saved = await updateEvent(initial.id, input, token);
      } else {
        return;
      }
      onSaved(saved, mode);
    } catch (error) {
      applyApiError(error);
    } finally {
      setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={pending} className="mt-6 flex flex-col gap-5">
      {formError ? <Alert tone="error">{formError}</Alert> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Event code"
          name="code"
          autoComplete="off"
          value={values.code}
          onChange={(event) => updateField('code', event.target.value)}
          error={errors.code}
          hint="Unique across all events. Letters, digits and hyphens."
        />
        <SelectField
          label="Category"
          name="category"
          value={values.category}
          onChange={(event) => updateField('category', event.target.value)}
          error={errors.category}
        >
          {EVENT_CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
        <div className="sm:col-span-2">
          <TextField
            label="Event name"
            name="name"
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            error={errors.name}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            label="Venue"
            name="venue"
            value={values.venue}
            onChange={(event) => updateField('venue', event.target.value)}
            error={errors.venue}
          />
        </div>
        <TextField
          label="Starts at"
          name="startsAt"
          type="datetime-local"
          value={values.startsAt}
          onChange={(event) => updateField('startsAt', event.target.value)}
          error={errors.startsAt}
          hint="Your local time zone."
        />
        <TextField
          label="Ticket price"
          name="ticketPrice"
          inputMode="decimal"
          placeholder="999.00"
          value={values.ticketPrice}
          onChange={(event) => updateField('ticketPrice', event.target.value)}
          error={errors.ticketPrice}
          hint="Existing bookings keep the price they were made at."
        />
        {mode === 'create' ? (
          <TextField
            label="Available seats"
            name="availableSeats"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={values.availableSeats}
            onChange={(event) => updateField('availableSeats', event.target.value)}
            error={errors.availableSeats}
          />
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="accent" size="lg" disabled={pending} className="flex-1">
          {pending ? 'Saving...' : mode === 'create' ? 'Create event' : 'Update Event'}
        </Button>
      </div>
    </form>
  );
}
