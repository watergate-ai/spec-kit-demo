import { checkExpenseDate, type DateError, type LocalDate } from './dates';
import { parseAmount, type AmountError, type Grosz } from './money';

export const categories = ['food', 'transport', 'education', 'other'] as const;
export type Category = (typeof categories)[number];

export type Expense = {
  id: string;
  description: string;
  amount: Grosz;
  date: LocalDate;
  category: Category;
};

export type ExpenseInput = { description: string; amount: string; date: string; category: string };

export type ExpenseErrors = Partial<{
  description: 'empty' | 'tooLong';
  amount: AmountError;
  date: DateError;
  category: 'invalid';
}>;

export const MAX_DESCRIPTION = 100;

export function isCategory(value: string): value is Category {
  return categories.some((c) => c === value);
}

export function validateExpenseInput(
  input: ExpenseInput,
  today: LocalDate,
): { ok: true; value: Omit<Expense, 'id'> } | { ok: false; errors: ExpenseErrors } {
  const errors: ExpenseErrors = {};
  const description = input.description.trim();
  if (description === '') errors.description = 'empty';
  else if (description.length > MAX_DESCRIPTION) errors.description = 'tooLong';

  const amount = parseAmount(input.amount);
  if (!amount.ok) errors.amount = amount.error;

  const dateError = checkExpenseDate(input.date, today);
  if (dateError) errors.date = dateError;

  if (!isCategory(input.category)) errors.category = 'invalid';

  if (!amount.ok || Object.keys(errors).length > 0 || !isCategory(input.category)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { description, amount: amount.value, date: input.date, category: input.category },
  };
}

export function validateBudgetInput(
  text: string,
): { ok: true; value: Grosz } | { ok: false; error: AmountError } {
  return parseAmount(text);
}
