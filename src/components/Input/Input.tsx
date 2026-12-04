import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import './Input.css';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Visible label, always shown above the field. */
  label: string;
  /** Message shown under the field when the value is invalid. */
  error?: string;
};

/** Collects a single line of text entered by the user. */
export function Input({ label, error, id, className = '', ...rest }: InputProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const errorId = `${fieldId}-error`;
  return (
    <div className={`pd-input ${className}`.trim()}>
      <label htmlFor={fieldId} className="pd-input__label">{label}</label>
      <input id={fieldId} className="pd-input__field" aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} {...rest} />
      {error && <p id={errorId} className="pd-input__error">{error}</p>}
    </div>
  );
}
