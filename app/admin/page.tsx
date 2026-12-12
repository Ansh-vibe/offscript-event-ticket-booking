import type { Metadata } from 'next';
import { AdminConsole } from '@/components/admin/admin-console';
import { RequireSession } from '@/components/session/require-session';

export const metadata: Metadata = {
  title: 'Organiser dashboard',
};

export default function AdminPage() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl md:text-6xl">Organiser dashboard</h1>
        <p className="mt-4 text-lg text-muted">
          Create and edit events, add seats and remove events that have no bookings. The API checks administrator
          rights for every change.
        </p>
      </header>
      <div className="mt-12">
        <RequireSession role="ADMIN">
          <AdminConsole />
        </RequireSession>
      </div>
    </main>
  );
}
