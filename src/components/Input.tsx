import { useId, type InputHTMLAttributes } from 'react';

export type InputProps = {
  label: string;
  hint?: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'style' | 'id'>;

export function Input({ label, hint, error, ...rest }: InputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={error ? 'ds-field ds-field--error' : 'ds-field'}>
      <label className="ds-text-label" htmlFor={id}>
        {label}
      </label>
      <input
        {...rest}
        id={id}
        className="ds-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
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
