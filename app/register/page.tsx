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
    <main id="main" className="relative mx-auto flex min-h-[calc(100dvh-8rem)] w-full max-w-7xl items-center justify-center overflow-hidden px-5 py-10 md:py-16">
      <div aria-hidden="true" className="absolute left-[8%] top-16 h-64 w-64 rounded-full bg-lilac/35 blur-3xl" />
      <div aria-hidden="true" className="absolute bottom-10 right-[8%] h-72 w-72 rounded-full bg-fuchsia-300/30 blur-3xl" />
      <AuthForm mode="register" nextPath={nextPath} />
    </main>
  );
}
