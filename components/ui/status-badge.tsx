import type { ReactNode } from 'react';

export type StatusTone = 'available' | 'low' | 'sold-out' | 'confirmed' | 'cancelled' | 'neutral';

const toneClass: Record<StatusTone, string> = {
  available: 'border-success text-success',
  low: 'border-ink bg-citron text-ink',
  'sold-out': 'border-danger bg-danger text-surface',
  confirmed: 'border-success text-success',
  cancelled: 'border-muted text-muted',
  neutral: 'border-ink text-ink',
};

export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${toneClass[tone]}`}
    >
      {children}
    </span>
  );
}
