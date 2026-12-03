import { useRef, useState, type FormEvent } from 'react';
import { firstOfMonth, type LocalDate } from '../budget/dates';
import {
  categories,
  validateExpenseInput,
  type Expense,
  type ExpenseErrors,
} from '../budget/expense';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { text } from './text';

const options = categories.map((c) => ({ value: c, label: text.categories[c] }));
const fieldOrder = ['description', 'amount', 'date', 'category'] as const;

export function ExpenseForm({
  today,
  onAdd,
}: {
  today: LocalDate;
  onAdd: (value: Omit<Expense, 'id'>) => void;
}) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState<string>(today);
  const [category, setCategory] = useState<string>('food');
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  const focusField = (name: string) => {
    const el = formRef.current?.elements.namedItem(name);
    if (el instanceof HTMLElement) el.focus();
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = validateExpenseInput({ description, amount, date, category }, today);
    if (!r.ok) {
      setErrors(r.errors);
      const first = fieldOrder.find((f) => r.errors[f]);
      if (first) focusField(first);
      return;
    }
    setErrors({});
    onAdd(r.value);
    setDescription('');
    setAmount('');
    setDate(today);
    focusField('description');
  }

  return (
    <Card heading={text.expenseForm.heading} headingLevel={2}>
      <form ref={formRef} className="tracker__form" onSubmit={submit} noValidate>
        <Input
          name="description"
          label={text.expenseForm.description}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={errors.description && text.errors.description[errors.description]}
        />
        <Input
          name="amount"
          label={text.expenseForm.amount}
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={errors.amount && text.errors.amount[errors.amount]}
        />
        <Input
          name="date"
          type="date"
          label={text.expenseForm.date}
          min={firstOfMonth(today)}
          max={today}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          error={errors.date && text.errors.date[errors.date]}
        />
        <Select
          name="category"
          label={text.expenseForm.category}
          options={options}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          error={errors.category && text.errors.category[errors.category]}
        />
        <Button type="submit">{text.expenseForm.submit}</Button>
      </form>
    </Card>
  );
}
