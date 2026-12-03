import type { ReactNode } from 'react';

export type CardProps = {
  heading?: string;
  headingLevel?: 2 | 3 | 4;
  /** Makes the heading a programmatic (not Tab) focus target. */
  headingFocusable?: boolean;
  children: ReactNode;
};

export function Card({ heading, headingLevel = 3, headingFocusable, children }: CardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="ds-card ds-surface">
      {heading ? <Heading className="ds-text-heading" tabIndex={headingFocusable ? -1 : undefined}>{heading}</Heading> : null}
      <div className="ds-card__body">{children}</div>
    </article>
  );
}
