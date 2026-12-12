import type { ReactNode } from 'react';
import { CheckIcon, ShieldIcon, SparklesIcon } from '@/components/ui/icons';

type AlertTone = 'success' | 'error' | 'info';

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
}

const toneClass: Record<AlertTone, string> = {
  success: 'border-green-200 bg-green-50 text-green-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  info: 'border-lilac/60 bg-lavender/70 text-violet-dark',
};

const iconClass: Record<AlertTone, string> = {
  success: 'bg-success text-white',
  error: 'bg-danger text-white',
  info: 'btn-gradient text-white',
};

// Errors use role="alert" so screen readers announce them immediately; other messages are polite status updates.
export function Alert({ tone = 'info', title, children }: AlertProps) {
  const Icon = tone === 'success' ? CheckIcon : tone === 'error' ? ShieldIcon : SparklesIcon;
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-3xl border px-4 py-3.5 ${toneClass[tone]}`}>
      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconClass[tone]}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="text-sm leading-relaxed">{children}</div> : null}
      </div>
    </div>
  );
}
