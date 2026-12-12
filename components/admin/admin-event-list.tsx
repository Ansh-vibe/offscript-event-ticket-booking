import { Button } from '@/components/ui/button';
import { CATEGORY_LABELS } from '@/lib/event-form';
import { describeAvailability, formatDateTime } from '@/lib/format';
import type { EventItem } from '@/lib/types';

interface AdminEventListProps {
  events: EventItem[];
  selectedId: string | null;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function AdminEventList({ events, selectedId, onEdit, onDelete }: AdminEventListProps) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {events.map((event) => {
        const selected = event.id === selectedId;
        const availability = describeAvailability(event.availableSeats);
        return (
          <li
            key={event.id}
            className={`flex flex-wrap items-start justify-between gap-4 py-5 ${selected ? 'bg-surface px-4' : ''}`}
          >
            <div className="min-w-0">
              <p className="font-display text-xl leading-tight">{event.name}</p>
              <p className="mt-1 text-sm text-muted">
                {event.code} · {CATEGORY_LABELS[event.category]} · <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
              </p>
              <p className="mt-1 text-sm font-medium">
                {availability.label} · {event.ticketPrice} per ticket
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => onEdit(event)} aria-label={`Edit ${event.name}`}>
                Edit
              </Button>
              <Button variant="ghost" onClick={() => onDelete(event)} aria-label={`Delete ${event.name}`} className="text-danger">
                Delete
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
