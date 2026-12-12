import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';

interface FieldFrameProps {
  label: string;
  error?: string;
  hint?: string;
  id?: string;
}

const controlClass =
  'min-h-11 w-full min-w-0 rounded-card border bg-surface px-3 py-2 text-base text-ink placeholder:text-muted';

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
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-semibold">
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
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-semibold">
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
