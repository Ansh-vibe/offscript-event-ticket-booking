'use client';

import Link from 'next/link';
import { useState } from 'react';
import useSWR from 'swr';
import { Alert } from '@/components/ui/alert';
import { Button, buttonClass } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EventGridSkeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { BookingRow } from '@/components/bookings/booking-row';
import { useSession } from '@/hooks/use-session';
import { ApiError, cancelBooking, listMyBookings } from '@/lib/api';
import type { BookingItem } from '@/lib/types';

interface Notice {
  tone: 'success' | 'error';
  message: string;
}

export function BookingsList() {
  const { token } = useSession();
  const { data: bookings, error, isLoading, mutate } = useSWR<BookingItem[], ApiError>(
    token ? (['my-bookings', token] as const) : null,
    ([, accessToken]: readonly ['my-bookings', string]) => listMyBookings(accessToken),
  );
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  if (!token) return null;

  async function confirmCancel() {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      const updated = await cancelBooking(cancelTarget.id, token!);
      setNotice({
        tone: 'success',
        message: `Cancelled ${updated.tickets} ${updated.tickets === 1 ? 'ticket' : 'tickets'} for ${updated.event.name}. The seats have been released.`,
      });
    } catch (cancelError) {
      setNotice({
        tone: 'error',
        message: cancelError instanceof ApiError ? cancelError.message : 'The booking could not be cancelled. Try again.',
      });
    } finally {
      setCancelTarget(null);
      setCancelling(false);
      await mutate();
    }
  }

  function renderList() {
    if (error) {
      return (
        <StatePanel
          tone="error"
          title="We could not load your bookings"
          description={error.message}
          action={
            <Button variant="outline" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      );
    }
    if (isLoading || !bookings) return <EventGridSkeleton count={3} />;
    if (bookings.length === 0) {
      return (
        <StatePanel
          title="No bookings yet"
          description="Bookings you make appear here once the server has saved them."
          action={
            <Link href="/events" className={buttonClass({ variant: 'primary' })}>
              Browse events
            </Link>
          }
        />
      );
    }
    return (
      <ul className="divide-y divide-line border-t-2 border-ink">
        {bookings.map((booking) => (
          <BookingRow key={booking.id} booking={booking} onCancel={() => setCancelTarget(booking)} />
        ))}
      </ul>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : null}
      {renderList()}
      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel this booking?"
        description={
          cancelTarget
            ? `${cancelTarget.tickets} ${cancelTarget.tickets === 1 ? 'ticket' : 'tickets'} for ${cancelTarget.event.name} will be cancelled and the seats returned to the event.`
            : ''
        }
        confirmLabel="Cancel booking"
        tone="danger"
        pending={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
