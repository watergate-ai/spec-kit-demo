import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { formatMoney, type Grosz } from '../budget/money';
import type { MonthlySummary } from '../budget/summary';
import { text } from './text';

export function SummaryCard({ budget, summary }: { budget: Grosz | null; summary: MonthlySummary }) {
  return (
    <Card heading={text.summary.heading} headingLevel={2}>
      <dl className="tracker__summary">
        <div className="tracker__summary-row">
          <dt>{text.summary.budget}</dt>
          <dd>{budget === null ? '—' : formatMoney(budget)}</dd>
        </div>
        <div className="tracker__summary-row">
          <dt>{text.summary.spent}</dt>
          <dd>{formatMoney(summary.spent)}</dd>
        </div>
        {summary.remaining === null ? null : (
          <div className="tracker__summary-row">
            <dt>{text.summary.remaining}</dt>
            <dd>
              {formatMoney(summary.remaining)}{' '}
              {summary.overspent ? <Badge tone="error">{text.summary.overspent}</Badge> : null}
            </dd>
          </div>
        )}
      </dl>
      {summary.remaining === null ? (
        <EmptyState
          title={text.summary.noBudgetTitle}
          description={text.summary.noBudgetDescription}
        />
      ) : null}
    </Card>
  );
}
