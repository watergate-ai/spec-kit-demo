import { useEffect, useRef } from 'react';
import { formatDate } from '../budget/dates';
import type { Expense } from '../budget/expense';
import { formatMoney } from '../budget/money';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { text } from './text';

export function ExpenseList({
  expenses,
  onDelete,
}: {
  expenses: readonly Expense[];
  onDelete: (id: string) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Index to focus after a deletion: next item's button, else previous, else the heading.
  const pendingFocus = useRef<number | null>(null);

  useEffect(() => {
    if (pendingFocus.current === null) return;
    const buttons = rootRef.current?.querySelectorAll<HTMLElement>('[data-delete]');
    const index = pendingFocus.current;
    pendingFocus.current = null;
    if (buttons && buttons.length > 0) buttons[Math.min(index, buttons.length - 1)].focus();
    else rootRef.current?.querySelector<HTMLElement>('h2')?.focus();
  }, [expenses]);

  function remove(index: number, id: string) {
    pendingFocus.current = index;
    onDelete(id);
  }

  return (
    <div ref={rootRef}>
      <Card heading={text.list.heading} headingLevel={2} headingFocusable>
        {expenses.length === 0 ? (
          <EmptyState title={text.list.emptyTitle} description={text.list.emptyDescription} />
        ) : (
          <ul className="tracker__list">
            {expenses.map((e, i) => (
              <li key={e.id} className="tracker__item">
                <div className="tracker__item-main">
                  <span>{e.description}</span>
                  <span className="tracker__item-meta ds-text-small">
                    {formatDate(e.date)}
                    <Badge tone="neutral">{text.categories[e.category]}</Badge>
                  </span>
                </div>
                <span className="tracker__item-amount">{formatMoney(e.amount)}</span>
                <Button
                  variant="destructive"
                  data-delete=""
                  aria-label={text.list.deleteLabel(
                    e.description,
                    formatMoney(e.amount),
                    formatDate(e.date),
                  )}
                  onClick={() => remove(i, e.id)}
                >
                  {text.list.delete}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
