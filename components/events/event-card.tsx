import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon, CalendarIcon, HeartIcon, PinIcon } from '@/components/ui/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { CATEGORY_LABELS } from '@/lib/event-form';
import { visualForEvent } from '@/lib/event-visuals';
import { describeAvailability, formatDateBadge, formatDateTime } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import type { EventItem } from '@/lib/types';

interface EventCardProps {
  event: EventItem;
}

// The title link's pseudo-element covers the whole card, so the entire card is one link target
// while the card keeps its own structure for screen readers.
export function EventCard({ event }: EventCardProps) {
  const availability = describeAvailability(event.availableSeats);
  const visual = visualForEvent(event);
  const badge = formatDateBadge(event.startsAt);

  return (
    <article className="card-shadow card-lift group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-white focus-within:ring-4 focus-within:ring-violet/20">
      <div className="relative h-52 overflow-hidden bg-plum">
        <Image
          src={visual.src}
          alt={visual.alt}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum/75 via-transparent to-plum/10" />
        <div className="absolute left-4 top-4 flex h-[4.5rem] w-14 flex-col items-center justify-center rounded-2xl bg-violet text-white shadow-[0_14px_30px_rgb(76_29_149/0.35)]">
          <span className="text-[0.65rem] font-extrabold tracking-[0.14em]">{badge.weekday}</span>
          <span className="text-2xl font-extrabold leading-none">{badge.day}</span>
          <span className="text-[0.65rem] font-extrabold tracking-[0.14em]">{badge.month}</span>
        </div>
        <span aria-hidden="true" className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/18 text-white backdrop-blur">
          <HeartIcon className="h-5 w-5" />
        </span>
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <span className="rounded-full bg-white/92 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-violet-dark backdrop-blur">
            {CATEGORY_LABELS[event.category]}
          </span>
          <StatusBadge tone={availability.tone}>{availability.label}</StatusBadge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold leading-snug">
          <Link href={`/events/${event.id}`} className="after:absolute after:inset-0 after:content-['']">
            {event.name}
          </Link>
        </h3>
        <p className="mt-3 flex items-start gap-2 text-sm text-muted">
          <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
          <span>{event.venue}</span>
        </p>
        <p className="mt-2 flex items-start gap-2 text-sm text-muted">
          <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
          <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
        </p>

        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">From</p>
            <p className="text-2xl font-extrabold tracking-tight">{formatMoney(event.ticketPrice)}</p>
          </div>
          <span className="btn-gradient inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-white">
            Book Now
            <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
