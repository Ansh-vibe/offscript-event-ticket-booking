import type { Metadata } from 'next';
import { AdminConsole } from '@/components/admin/admin-console';
import { RequireSession } from '@/components/session/require-session';

export const metadata: Metadata = {
  title: 'Organiser dashboard',
};

export default function AdminPage() {
  return (
    <main id="main" className="mx-auto max-w-7xl px-5 py-10 md:py-14">
      <header className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet">Organiser workspace</p>
        <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">Organiser Dashboard</h1>
        <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">
          Manage your events and bookings. Create and edit events, add seats and remove events that have no bookings.
          The API checks administrator rights for every change.
        </p>
      </header>
      <div className="mt-10">
        <RequireSession role="ADMIN">
          <AdminConsole />
        </RequireSession>
      </div>
    </main>
  );
}
