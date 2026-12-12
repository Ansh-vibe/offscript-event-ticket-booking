import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { TicketIcon } from '@/components/ui/icons';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[65dvh] max-w-3xl items-center px-5 py-16">
      <section className="card-shadow relative w-full overflow-hidden rounded-[2rem] border border-line bg-white px-6 py-14 text-center md:px-12">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-lavender" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-fuchsia-100" />
        <div className="relative">
          <span className="btn-gradient mx-auto flex h-20 w-20 -rotate-6 items-center justify-center rounded-[1.75rem] text-white">
            <TicketIcon className="h-11 w-11" />
          </span>
          <p className="mt-7 text-sm font-extrabold uppercase tracking-[0.2em] text-violet">404</p>
          <h1 className="mt-2 text-4xl font-extrabold">This moment is offscript</h1>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted">
            The page you are looking for could not be found. Browse upcoming events to find your next unforgettable
            moment.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/events" className={buttonClass({ variant: 'primary', size: 'lg' })}>
              Browse events
            </Link>
            <Link href="/" className={buttonClass({ variant: 'outline', size: 'lg' })}>
              Go Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
