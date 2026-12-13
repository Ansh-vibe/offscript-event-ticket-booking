import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';

interface FieldFrameProps {
  label: string;
  error?: string;
  hint?: string;
  id?: string;
}

const controlClass =
  'min-h-12 w-full min-w-0 rounded-2xl border bg-white px-4 py-3 text-base text-ink shadow-[inset_0_1px_2px_rgb(76_29_149/0.05)] transition placeholder:text-muted/70 hover:border-lilac focus:border-violet focus:outline-none focus:ring-4 focus:ring-violet/15';

function useFieldIds({ id, error, hint }: Pick<FieldFrameProps, 'id' | 'error' | 'hint'>) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = [error ? `${fieldId}-error` : null, hint && !error ? `${fieldId}-hint` : null]
    .filter(Boolean)
    .join(' ');
  return { fieldId, describedBy: describedBy || undefined };
}

function FieldMessages({ fieldId, error, hint }: { fieldId: string; error?: string; hint?: string }) {
  return (
    <>
      {hint && !error ? (
        <p id={`${fieldId}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${fieldId}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function TextField({
  label,
  error,
  hint,
  id,
  className = '',
  ...inputProps
}: FieldFrameProps & InputHTMLAttributes<HTMLInputElement>) {
  const { fieldId, describedBy } = useFieldIds({ id, error, hint });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={fieldId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${controlClass} ${error ? 'border-danger' : 'border-line'} ${className}`}
        {...inputProps}
      />
      <FieldMessages fieldId={fieldId} error={error} hint={hint} />
    </div>
  );
}

export function SelectField({
  label,
  error,
  hint,
  id,
  className = '',
  children,
  ...selectProps
}: FieldFrameProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const { fieldId, describedBy } = useFieldIds({ id, error, hint });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={fieldId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${controlClass} ${error ? 'border-danger' : 'border-line'} ${className}`}
        {...selectProps}
      >
        {children}
      </select>
      <FieldMessages fieldId={fieldId} error={error} hint={hint} />
    </div>
  );
}
