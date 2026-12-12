import Image from 'next/image';
import { EditIcon, TrashIcon } from '@/components/ui/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { CATEGORY_LABELS } from '@/lib/event-form';
import { visualForEvent } from '@/lib/event-visuals';
import { describeAvailability, formatDateTime } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import type { EventItem } from '@/lib/types';

interface AdminEventListProps {
  events: EventItem[];
  selectedId: string | null;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function AdminEventList({ events, selectedId, onEdit, onDelete }: AdminEventListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {events.map((event) => {
        const selected = event.id === selectedId;
        const availability = describeAvailability(event.availableSeats);
        const visual = visualForEvent(event);
        return (
          <li
            key={event.id}
            className={`flex gap-4 rounded-[1.5rem] border p-3 transition duration-300 ${
              selected ? 'border-lilac bg-lavender/70 shadow-[0_16px_35px_rgb(76_29_149/0.12)]' : 'border-line bg-white hover:border-lilac hover:bg-lavender/35'
            }`}
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl bg-plum sm:h-28 sm:w-32">
              <Image src={visual.src} alt={visual.alt} fill sizes="128px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1 py-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-lg font-extrabold leading-tight">{event.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {event.code} · {CATEGORY_LABELS[event.category]}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
                  </p>
                </div>
                <StatusBadge tone={availability.tone}>{event.availableSeats > 0 ? 'Active' : 'Sold out'}</StatusBadge>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold">
                  {availability.label} · {formatMoney(event.ticketPrice)} per ticket
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(event)}
                    aria-label={`Edit ${event.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-violet shadow-sm transition hover:bg-lavender"
                  >
                    <EditIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(event)}
                    aria-label={`Delete ${event.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-red-100 bg-red-50 text-danger shadow-sm transition hover:bg-red-100"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
