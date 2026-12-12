import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  CpuIcon,
  LaughIcon,
  MusicIcon,
  PaletteIcon,
  SearchIcon,
  ShieldIcon,
  SparklesIcon,
  TicketIcon,
  TrophyIcon,
} from '@/components/ui/icons';
import { HERO_VISUAL } from '@/lib/event-visuals';

const categories = [
  { label: 'Music', value: 'CONCERT', Icon: MusicIcon },
  { label: 'Sports', value: 'SPORTS', Icon: TrophyIcon },
  { label: 'Tech', value: 'CONFERENCE', Icon: CpuIcon },
  { label: 'Arts', value: 'THEATRE', Icon: PaletteIcon },
  { label: 'Comedy', value: 'OTHER', Icon: LaughIcon },
];

const bookingSteps = [
  {
    title: 'Find an event',
    text: 'Search by name or venue, then narrow results by category, date and price.',
    Icon: SearchIcon,
  },
  {
    title: 'Choose your tickets',
    text: 'Pick the number of tickets you need. The total is calculated before you confirm.',
    Icon: TicketIcon,
  },
  {
    title: 'Get a confirmed booking',
    text: 'A booking appears in My Bookings only after the server has saved it.',
    Icon: CheckIcon,
  },
];

export function LandingHero() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-5 md:pt-8">
        <div className="animate-rise relative isolate overflow-hidden rounded-[2rem] bg-plum text-white shadow-[0_35px_90px_rgb(18_8_38/0.35)] md:rounded-[2.75rem]">
          <Image
            src={HERO_VISUAL.src}
            alt={HERO_VISUAL.alt}
            fill
            priority
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="-z-20 object-cover object-center opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(9_3_28/0.97)_0%,rgb(24_7_58/0.88)_42%,rgb(76_29_149/0.28)_72%,rgb(18_8_38/0.18)_100%)]"
          />
          <div aria-hidden="true" className="hero-grid absolute inset-0 -z-10" />
          <div aria-hidden="true" className="absolute -left-24 top-24 -z-10 h-72 w-72 rounded-full bg-violet/35 blur-3xl" />
          <div aria-hidden="true" className="absolute bottom-0 right-1/4 -z-10 h-64 w-64 rounded-full bg-fuchsia-500/25 blur-3xl" />

          <div className="grid min-h-[620px] items-center gap-12 px-5 py-12 sm:px-10 sm:py-14 lg:grid-cols-[1.08fr_0.92fr] lg:px-14 lg:py-20">
            <div className="min-w-0 max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[0.65rem] font-bold uppercase tracking-[0.14em] sm:px-4 sm:text-xs sm:tracking-[0.18em] text-lilac backdrop-blur">
                <SparklesIcon className="h-4 w-4" />
                Concerts · Conferences · Sport · Theatre
              </p>
              <h1 className="mt-7 break-words text-[2.65rem] font-extrabold leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
                Discover your
                <br />
                next <span className="text-gradient italic">unforgettable</span>
                <br />
                moment.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/78 sm:text-lg">
                Find, book and experience the best events with live seat availability, transparent pricing and a
                confirmed booking saved to your account.
              </p>

              <form action="/events" method="get" className="mt-9 flex w-full max-w-xl items-center rounded-full bg-white p-1.5 shadow-[0_20px_50px_rgb(0_0_0/0.28)]">
                <label htmlFor="hero-search" className="sr-only">
                  Search events or venues
                </label>
                <SearchIcon className="ml-4 h-5 w-5 shrink-0 text-muted" />
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Search events, venues..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-ink outline-none placeholder:text-muted"
                />
                <button
                  type="submit"
                  aria-label="Search events"
                  className="btn-gradient flex h-12 w-14 shrink-0 items-center justify-center rounded-full text-white transition hover:scale-[1.03]"
                >
                  <SearchIcon className="h-5 w-5" />
                </button>
              </form>

              <nav aria-label="Event categories" className="mt-6 flex flex-wrap gap-2.5">
                {categories.map(({ label, value, Icon }) => (
                  <Link
                    key={value}
                    href={`/events?category=${value}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-lilac hover:bg-violet"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
              </nav>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/events"
                  className="btn-gradient inline-flex min-h-12 items-center gap-2 rounded-full px-7 font-semibold text-white transition hover:-translate-y-0.5"
                >
                  Browse events
                  <ArrowRightIcon className="h-5 w-5" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-12 items-center rounded-full border border-white/25 bg-white/10 px-7 font-semibold text-white backdrop-blur transition hover:bg-white hover:text-violet-dark"
                >
                  Create account
                </Link>
              </div>
            </div>

            <div className="relative hidden min-h-[430px] lg:block" aria-hidden="true">
              <div className="animate-float absolute bottom-8 right-2 w-80 rotate-[-3deg] rounded-[2rem] border border-white/25 bg-white/12 p-5 shadow-[0_30px_70px_rgb(0_0_0/0.35)] backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet">
                    <TicketIcon className="h-7 w-7" />
                  </span>
                  <span className="rounded-full bg-green-400/20 px-3 py-1 text-xs font-bold text-green-200">Live seats</span>
                </div>
                <p className="mt-6 text-sm font-medium text-white/70">Your next night out</p>
                <p className="mt-1 text-2xl font-bold leading-tight">Booked in minutes.</p>
                <div className="my-5 border-t border-dashed border-white/25" />
                <div className="flex items-center justify-between text-sm text-white/75">
                  <span className="inline-flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" /> Upcoming events
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ShieldIcon className="h-4 w-4" /> Server confirmed
                  </span>
                </div>
              </div>
              <p className="absolute right-8 top-8 rotate-[-7deg] text-4xl font-bold italic leading-tight text-white drop-shadow-[0_8px_24px_rgb(0_0_0/0.45)]">
                Live the
                <br />
                Moment
                <span className="mt-2 block h-1 w-32 rounded-full bg-fuchsia-400" />
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-booking-heading" className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet">Simple booking flow</p>
            <h2 id="how-booking-heading" className="mt-2 text-3xl font-bold md:text-4xl">
              How booking works
            </h2>
          </div>
          <Link href="/events" className="inline-flex items-center gap-2 font-semibold text-violet hover:text-violet-dark">
            Explore events <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {bookingSteps.map((step, index) => (
            <li key={step.title} className="card-shadow card-lift relative overflow-hidden rounded-[1.75rem] border border-line bg-white p-6">
              <span aria-hidden="true" className="absolute -right-3 -top-7 text-8xl font-extrabold text-lavender">
                {index + 1}
              </span>
              <span className="btn-gradient relative flex h-12 w-12 items-center justify-center rounded-2xl text-white">
                <step.Icon className="h-6 w-6" />
              </span>
              <h3 className="relative mt-5 text-xl font-bold">{step.title}</h3>
              <p className="relative mt-2 leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
