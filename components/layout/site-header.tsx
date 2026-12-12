'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { buttonClass } from '@/components/ui/button';
import { useSession } from '@/hooks/use-session';
import type { SessionUser } from '@/lib/types';

interface NavLink {
  href: string;
  label: string;
}

function navLinksFor(user: SessionUser | null): NavLink[] {
  const links: NavLink[] = [{ href: '/events', label: 'Events' }];
  if (user) links.push({ href: '/bookings', label: 'My bookings' });
  if (user?.role === 'ADMIN') links.push({ href: '/admin', label: 'Organiser' });
  return links;
}

export function SiteHeader() {
  const { ready, user, endSession } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  function handleSignOut() {
    endSession();
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          OFFSCRIPT
        </Link>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
          {navLinksFor(user).map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`py-1 underline-offset-4 hover:underline ${active ? 'text-cobalt underline' : ''}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex min-h-11 items-center gap-3 text-sm">
          {!ready ? null : user ? (
            <>
              <span className="hidden max-w-56 truncate text-muted md:inline">{user.email}</span>
              <button type="button" onClick={handleSignOut} className={buttonClass({ variant: 'outline' })}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="py-2 font-medium underline-offset-4 hover:underline">
                Sign in
              </Link>
              <Link href="/register" className={buttonClass({ variant: 'outline' })}>
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
