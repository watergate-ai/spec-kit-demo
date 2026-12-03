import { useState, type FormEvent } from 'react';
import { validateBudgetInput } from '../budget/expense';
import { type Grosz } from '../budget/money';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { text } from './text';

const toText = (g: Grosz) => (g / 100).toFixed(2).replace('.', ',');

export function BudgetForm({ budget, onSet }: { budget: Grosz | null; onSet: (amount: Grosz) => void }) {
  const [value, setValue] = useState(budget === null ? '' : toText(budget));
  const [error, setError] = useState<string | undefined>();

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = validateBudgetInput(value);
    if (!r.ok) {
      setError(text.errors.amount[r.error]);
      return;
    }
    setError(undefined);
    setValue(toText(r.value));
    onSet(r.value);
  }

  return (
    <Card heading={text.budgetForm.heading} headingLevel={2}>
      <form className="tracker__form" onSubmit={submit} noValidate>
        <Input
          label={text.budgetForm.label}
          inputMode="decimal"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          error={error}
        />
        <Button type="submit">{budget === null ? text.budgetForm.set : text.budgetForm.change}</Button>
      </form>
    </Card>
  );
}
