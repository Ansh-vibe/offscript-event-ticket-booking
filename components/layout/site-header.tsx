'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/layout/logo';
import { buttonClass } from '@/components/ui/button';
import { useSession } from '@/hooks/use-session';
import type { SessionUser } from '@/lib/types';

interface NavLink {
  href: string;
  label: string;
}

function navLinksFor(user: SessionUser | null): NavLink[] {
  const links: NavLink[] = [{ href: '/events', label: 'Events' }];
  if (user) links.push({ href: '/bookings', label: 'My Bookings' });
  if (user?.role === 'ADMIN') links.push({ href: '/admin', label: 'Organiser' });
  return links;
}

function initials(email: string): string {
  const name = email.split('@')[0] ?? 'O';
  return name.slice(0, 2).toUpperCase();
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
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 shadow-[0_10px_35px_rgb(76_29_149/0.06)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3.5">
        <Logo />

        <nav
          aria-label="Primary"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full bg-lavender/70 p-1 text-sm font-semibold sm:order-none sm:w-auto"
        >
          {navLinksFor(user).map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded-full px-4 py-2 transition duration-300 ${
                  active ? 'btn-gradient text-white' : 'text-violet-dark hover:bg-white hover:text-violet'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex min-h-11 items-center gap-2.5 text-sm">
          {!ready ? null : user ? (
            <>
              <span
                className="btn-gradient hidden h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-white md:flex"
                title={user.email}
                aria-label={`Signed in as ${user.email}`}
              >
                {initials(user.email)}
              </span>
              <button type="button" onClick={handleSignOut} className={buttonClass({ variant: 'outline' })}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-2.5 font-semibold text-violet-dark transition hover:bg-lavender">
                Sign in
              </Link>
              <Link href="/register" className={buttonClass({ variant: 'primary' })}>
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
