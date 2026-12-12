import type { Metadata } from 'next';
import { EventDetail } from '@/components/events/event-detail';
import { RequireSession } from '@/components/session/require-session';

export const metadata: Metadata = {
  title: 'Event details',
};

interface EventPageProps {
  params: Promise<{ id: string }>;
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;

  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <RequireSession>
        <EventDetail eventId={id} />
      </RequireSession>
    </main>
  );
}
