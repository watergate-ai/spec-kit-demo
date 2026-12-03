import { formatMoney } from '../budget/money';
import type { MonthlySummary } from '../budget/summary';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProportionBar } from '../components/ProportionBar';
import { text } from './text';

export function Breakdown({ summary }: { summary: MonthlySummary }) {
  return (
    <Card heading={text.breakdown.heading} headingLevel={2}>
      {summary.spent === 0 ? (
        <EmptyState title={text.breakdown.emptyTitle} description={text.breakdown.emptyDescription} />
      ) : (
        <div className="tracker__bars">
          {summary.byCategory.map((row) => (
            <ProportionBar
              key={row.category}
              label={text.categories[row.category]}
              valueText={`${formatMoney(row.total)} (${row.percent}%)`}
              ratio={row.ratio}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
