'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pending?: boolean;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

// Native <dialog> gives focus trapping, Escape handling and inert background content for free.
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  pending = false,
  tone = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      className="m-auto w-[min(92vw,28rem)] border border-ink bg-surface p-0 text-ink backdrop:bg-ink/40"
    >
      <div className="flex flex-col gap-5 p-6">
        <h2 id={titleId} className="font-display text-2xl leading-tight">
          {title}
        </h2>
        <div className="text-muted">{description}</div>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={onCancel} disabled={pending}>
            Keep it
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={pending}>
            {pending ? 'Working...' : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
