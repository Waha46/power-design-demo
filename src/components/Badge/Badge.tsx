import type { HTMLAttributes } from 'react';
import './Badge.css';

export type BadgeProps = HTMLAttributes<HTMLSpanElement>;

/** Highlights a short status or attribute next to related content. */
export function Badge({ className = '', ...rest }: BadgeProps) {
  return <span className={`pd-badge ${className}`.trim()} {...rest} />;
}
