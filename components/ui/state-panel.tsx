import type { ReactNode } from 'react';

interface StatePanelProps {
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

export function StatePanel({ title, description, action, tone = 'neutral' }: StatePanelProps) {
  return (
    <section
      className={`flex flex-col items-start gap-4 border-l-4 bg-surface p-6 md:p-8 ${
        tone === 'error' ? 'border-danger' : 'border-ink'
      }`}
    >
      <h2 className="font-display text-2xl leading-tight">{title}</h2>
      {description ? <p className="max-w-prose text-muted">{description}</p> : null}
      {action ? <div className="mt-2 flex flex-wrap gap-3">{action}</div> : null}
    </section>
  );
}
