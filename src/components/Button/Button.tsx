import type { ButtonHTMLAttributes } from 'react';
import './Button.css';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Visual weight of the action. One Primary per action area. */
  variant?: 'primary' | 'secondary';
};

/** Triggers an action or moves the user to the next step. */
export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`pd-button pd-button--${variant} ${className}`.trim()} {...rest} />;
}
