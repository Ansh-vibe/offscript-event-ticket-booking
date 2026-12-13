import type { ReactNode } from 'react';
import { ShieldIcon, SparklesIcon, TicketIcon } from '@/components/ui/icons';

interface StatePanelProps {
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

export function StatePanel({ title, description, action, tone = 'neutral' }: StatePanelProps) {
  const accessDenied = /administrator|access/i.test(title);
  const soldOut = /sold out/i.test(title);
  const Icon = accessDenied ? ShieldIcon : soldOut ? TicketIcon : SparklesIcon;

  return (
    <section className="card-shadow relative overflow-hidden rounded-[2rem] border border-line bg-white px-6 py-12 text-center md:px-10">
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-lavender" />
      <div aria-hidden="true" className="absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-fuchsia-100" />
      <div className="relative mx-auto flex max-w-xl flex-col items-center">
        <span
          className={`flex h-20 w-20 items-center justify-center rounded-[1.75rem] ${
            tone === 'error' ? 'bg-red-50 text-danger ring-1 ring-red-100' : 'bg-lavender text-violet ring-1 ring-lilac/50'
          }`}
        >
          <Icon className="h-10 w-10" />
        </span>
        <h2 className="mt-6 text-3xl font-bold leading-tight">{accessDenied ? 'Access Denied' : title}</h2>
        {description ? <p className="mt-3 max-w-prose leading-relaxed text-muted">{description}</p> : null}
        {action ? <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div> : null}
      </div>
    </section>
  );
}
