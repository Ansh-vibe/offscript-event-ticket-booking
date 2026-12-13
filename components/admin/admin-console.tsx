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
import { CalendarIcon, LayoutDashboardIcon, PlusIcon, SparklesIcon, TicketIcon, UsersIcon } from '@/components/ui/icons';
import { Logo } from '@/components/layout/logo';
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

  const totalAvailableSeats = events.reduce((sum, event) => sum + event.availableSeats, 0);
  const categoryCount = new Set(events.map((event) => event.category)).size;
  const soldOutCount = events.filter((event) => event.availableSeats <= 0).length;
  const summary = [
    { label: 'Upcoming Events', value: data?.pagination.total ?? events.length, Icon: CalendarIcon },
    { label: 'Available Seats', value: totalAvailableSeats.toLocaleString('en-IN'), Icon: TicketIcon },
    { label: 'Categories Live', value: categoryCount, Icon: SparklesIcon },
    { label: 'Sold Out Events', value: soldOutCount, Icon: UsersIcon },
  ];

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[15rem_1fr]">
      <aside className="overflow-hidden rounded-[2rem] bg-plum p-5 text-white shadow-[0_28px_70px_rgb(18_8_38/0.28)] xl:sticky xl:top-28">
        <Logo dark />
        <nav aria-label="Organiser" className="mt-8 flex gap-2 overflow-x-auto xl:flex-col xl:overflow-visible">
          <a href="#events-heading" className="btn-gradient inline-flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 text-sm font-bold text-white">
            <LayoutDashboardIcon className="h-5 w-5" /> Dashboard
          </a>
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setSelected(null);
            }}
            className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold text-white/78 transition hover:bg-white/10 hover:text-white"
          >
            <PlusIcon className="h-5 w-5" /> Create Event
          </button>
          <a href="#events-heading" className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 text-sm font-semibold text-white/78 transition hover:bg-white/10 hover:text-white">
            <CalendarIcon className="h-5 w-5" /> Manage Events
          </a>
          <a href="#add-seats-heading" className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 text-sm font-semibold text-white/78 transition hover:bg-white/10 hover:text-white">
            <TicketIcon className="h-5 w-5" /> Add Seats
          </a>
        </nav>
        <div className="mt-8 hidden rounded-3xl border border-white/12 bg-white/8 p-4 xl:block">
          <p className="text-sm font-bold">Live inventory</p>
          <p className="mt-1 text-sm leading-relaxed text-white/65">
            Seat counts below come from the API and update after bookings, cancellations and seat additions.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : null}

        <section aria-label="Organiser summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map(({ label, value, Icon }) => (
            <article key={label} className="card-shadow card-lift rounded-[1.75rem] border border-line bg-white p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender text-violet">
                <Icon className="h-6 w-6" />
              </span>
              <p className="mt-4 text-sm font-medium text-muted">{label}</p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
            </article>
          ))}
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.05fr]">
          <section aria-labelledby="events-heading" className="card-shadow min-w-0 rounded-[2rem] border border-line bg-white p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="events-heading" className="text-2xl font-extrabold">
                  Recent Events
                </h2>
                <p className="mt-1 text-sm text-muted">Upcoming events only. Past events are not listed here.</p>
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
                placeholder="Search your events..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className="mt-6">{renderEventList()}</div>
          </section>

          <section aria-labelledby="editor-heading" className="card-shadow min-w-0 rounded-[2rem] border border-line bg-white p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-violet">
              {selected ? 'Edit Event' : 'Create Event'}
            </p>
            <h2 id="editor-heading" className="mt-2 text-2xl font-extrabold">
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
            ) : (
              <div className="mt-8 rounded-3xl bg-lavender/65 p-5 text-sm leading-relaxed text-muted">
                Select an existing event to add seats, or create a new event with its starting seat count.
              </div>
            )}
          </section>
        </div>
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
