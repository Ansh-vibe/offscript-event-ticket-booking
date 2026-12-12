import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/auth-form';
import { safeNextPath } from '@/lib/redirect';

export const metadata: Metadata = {
  title: 'Create account',
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const nextPath = safeNextPath(typeof params.next === 'string' ? params.next : undefined);

  return (
    <main id="main" className="mx-auto grid min-h-[70dvh] max-w-5xl content-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div className="max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cobalt">New to OFFSCRIPT</p>
        <p className="mt-4 font-display text-4xl leading-tight text-balance">
          Create an attendee account to book tickets and keep track of them.
        </p>
        <p className="mt-6 text-muted">Accounts are created as attendee accounts. Organiser access is granted separately.</p>
      </div>
      <AuthForm mode="register" nextPath={nextPath} />
    </main>
  );
}
