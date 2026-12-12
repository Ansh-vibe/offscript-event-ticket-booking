'use client';

import { useDeferredValue, useState } from 'react';
import useSWR from 'swr';
import { AddSeatsForm } from '@/components/admin/add-seats-form';
import { AdminEventList } from '@/components/admin/admin-event-list';
import { EventForm } from '@/components/admin/event-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { TextField } from '@/components/ui/field';
import { EventGridSkeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { useSession } from '@/hooks/use-session';
import { ApiError, deleteEvent, searchEvents } from '@/lib/api';
import type { EventItem, EventPage } from '@/lib/types';

interface Notice {
  tone: 'success' | 'error';
  message: string;
}

export function AdminConsole() {
  const { token } = useSession();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim());
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // The search endpoint lists upcoming events only, so past events are not managed from this console.
  const { data, error, isLoading, mutate } = useSWR<EventPage, ApiError>(
    token ? (['admin-events', deferredQuery, token] as const) : null,
    ([, search, accessToken]: readonly ['admin-events', string, string]) =>
      searchEvents({ q: search || undefined, sort: 'startsAt', order: 'asc', pageSize: 50 }, accessToken),
  );

  if (!token) return null;

  const events = data?.data ?? [];

  function handleSaved(event: EventItem, mode: 'create' | 'edit') {
    setSelected(event);
    setNotice({
      tone: 'success',
      message:
        mode === 'create'
          ? `Created ${event.name} with ${event.availableSeats} seats.`
          : `Saved changes to ${event.name}.`,
    });
    void mutate();
  }

  function handleSeatsAdded(event: EventItem) {
    setSelected(event);
    setNotice({ tone: 'success', message: `Seats updated. ${event.name} now has ${event.availableSeats} available.` });
    void mutate();
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id, token!);
      setNotice({ tone: 'success', message: `Deleted ${deleteTarget.name}.` });
      if (selected?.id === deleteTarget.id) setSelected(null);
    } catch (deleteError) {
      setNotice({
        tone: 'error',
        message: deleteError instanceof ApiError ? deleteError.message : 'The event could not be deleted.',
      });
    } finally {
      setDeleteTarget(null);
      setDeleting(false);
      await mutate();
    }
  }

  function renderEventList() {
    if (error) {
      return (
        <StatePanel
          tone="error"
          title="We could not load events"
          description={error.message}
          action={
            <Button variant="outline" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      );
    }
    if (isLoading || !data) return <EventGridSkeleton count={3} />;
    if (events.length === 0) {
      return (
        <StatePanel
          title={deferredQuery ? 'No events match this search' : 'No upcoming events'}
          description={deferredQuery ? 'Try a different name or venue.' : 'Create an event to start selling tickets.'}
        />
      );
    }
    return (
      <AdminEventList
        events={events}
        selectedId={selected?.id ?? null}
        onEdit={(event) => {
          setNotice(null);
          setSelected(event);
        }}
        onDelete={setDeleteTarget}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : null}

      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr]">
        <section aria-labelledby="events-heading" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <h2 id="events-heading" className="font-display text-2xl">
                Upcoming events
              </h2>
              <p className="mt-1 text-sm text-muted">Past events are not listed here.</p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setNotice(null);
                setSelected(null);
              }}
            >
              New event
            </Button>
          </div>

          <div className="mt-6">
            <TextField
              label="Filter by name or venue"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="mt-6">{renderEventList()}</div>
        </section>

        <section aria-labelledby="editor-heading" className="min-w-0 border-t-2 border-ink pt-6 lg:border-t-0 lg:pt-0">
          <h2 id="editor-heading" className="font-display text-2xl">
            {selected ? `Edit ${selected.name}` : 'Create an event'}
          </h2>
          <EventForm
            key={selected?.id ?? 'new-event'}
            mode={selected ? 'edit' : 'create'}
            initial={selected ?? undefined}
            token={token}
            onSaved={handleSaved}
          />
          {selected ? (
            <AddSeatsForm
              key={`${selected.id}-${selected.availableSeats}`}
              event={selected}
              token={token}
              onAdded={handleSeatsAdded}
            />
          ) : null}
        </section>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this event?"
        description={
          deleteTarget
            ? `${deleteTarget.name} will be removed. Events with bookings cannot be deleted, so their booking history is preserved.`
            : ''
        }
        confirmLabel="Delete event"
        tone="danger"
        pending={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
