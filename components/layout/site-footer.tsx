import Link from 'next/link';
import { Logo } from '@/components/layout/logo';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-white/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            Discover your next unforgettable moment across concerts, conferences, sport and theatre.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-violet-dark">
          <Link href="/events" className="hover:text-violet">
            Events
          </Link>
          <Link href="/bookings" className="hover:text-violet">
            My Bookings
          </Link>
          <Link href="/admin" className="hover:text-violet">
            Organiser
          </Link>
          <Link href="/login" className="hover:text-violet">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
