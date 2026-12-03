import { useId, type SelectHTMLAttributes } from 'react';

export type SelectOption = { value: string; label: string };

export type SelectProps = {
  label: string;
  options: readonly SelectOption[];
  hint?: string;
  error?: string;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'style' | 'id' | 'children'>;

export function Select({ label, options, hint, error, ...rest }: SelectProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={error ? 'ds-field ds-field--error' : 'ds-field'}>
      <label className="ds-text-label" htmlFor={id}>
        {label}
      </label>
      <select
        {...rest}
        id={id}
        className="ds-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint ? (
        <p id={hintId} className="ds-field__hint ds-text-small">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="ds-field__error ds-text-small">
          <span aria-hidden="true">⚠</span>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
