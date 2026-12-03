import type { ReactNode } from 'react';

export const badgeTones = ['neutral', 'positive', 'warning', 'error'] as const;
export type BadgeTone = (typeof badgeTones)[number];

// A symbol accompanies each tone so meaning never depends on colour alone.
const symbols: Record<BadgeTone, string> = {
  neutral: '•',
  positive: '✓',
  warning: '⚠',
  error: '✕',
};

export type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
};

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span className={`ds-badge ds-badge--${tone} ds-text-label`}>
      <span aria-hidden="true">{symbols[tone]}</span>
      <span>{children}</span>
    </span>
  );
}
