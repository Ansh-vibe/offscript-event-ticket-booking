import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/auth-form';
import { safeNextPath } from '@/lib/redirect';

export const metadata: Metadata = {
  title: 'Sign in',
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = safeNextPath(typeof params.next === 'string' ? params.next : undefined);

  return (
    <main id="main" className="mx-auto grid min-h-[70dvh] max-w-5xl content-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div className="max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cobalt">Welcome back</p>
        <p className="mt-4 font-display text-4xl leading-tight text-balance">
          Sign in to browse events and manage your bookings.
        </p>
      </div>
      <AuthForm mode="login" nextPath={nextPath} />
    </main>
  );
}
