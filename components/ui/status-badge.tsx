import type { ReactNode } from 'react';

export type StatusTone = 'available' | 'low' | 'sold-out' | 'confirmed' | 'cancelled' | 'neutral';

const toneClass: Record<StatusTone, string> = {
  available: 'border-green-200 bg-green-50 text-green-700',
  low: 'border-amber-200 bg-amber-50 text-amber-700',
  'sold-out': 'border-danger bg-danger text-white',
  confirmed: 'border-green-200 bg-green-50 text-green-700',
  cancelled: 'border-line bg-lavender text-muted',
  neutral: 'border-lilac/60 bg-lavender text-violet-dark',
};

export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${toneClass[tone]}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
