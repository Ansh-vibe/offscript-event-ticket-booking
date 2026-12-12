import type { ReactNode } from 'react';

type AlertTone = 'success' | 'error' | 'info';

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
}

const toneClass: Record<AlertTone, string> = {
  success: 'border-success',
  error: 'border-danger',
  info: 'border-cobalt',
};

const titleClass: Record<AlertTone, string> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-cobalt',
};

// Errors use role="alert" so screen readers announce them immediately; other messages are polite status updates.
export function Alert({ tone = 'info', title, children }: AlertProps) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`border-l-4 bg-surface px-4 py-3 ${toneClass[tone]}`}>
      {title ? <p className={`font-semibold ${titleClass[tone]}`}>{title}</p> : null}
      {children ? <div className="text-sm leading-relaxed text-ink">{children}</div> : null}
    </div>
  );
}
