import { monthOf, type LocalDate } from './dates';
import { categories, type Category, type Expense } from './expense';
import { subtractGrosz, sumGrosz, type Grosz } from './money';
import type { TrackerState } from './state';

export type CategoryRow = { category: Category; total: Grosz; ratio: number; percent: number };

export type MonthlySummary = {
  month: string;
  expenses: Expense[];
  spent: Grosz;
  remaining: Grosz | null;
  overspent: boolean;
  byCategory: CategoryRow[];
};

export function computeSummary(state: TrackerState, today: LocalDate): MonthlySummary {
  const month = monthOf(today);
  // Insertion order reversed first, then a stable sort by date desc: ties = newest added first.
  const expenses = state.expenses
    .filter((e) => monthOf(e.date) === month)
    .reverse()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const spent = sumGrosz(expenses.map((e) => e.amount));
  const remaining = state.budget === null ? null : subtractGrosz(state.budget, spent);
  const byCategory = categories.map((category): CategoryRow => {
    const total = sumGrosz(expenses.filter((e) => e.category === category).map((e) => e.amount));
    return {
      category,
      total,
      ratio: spent === 0 ? 0 : total / spent,
      percent: spent === 0 ? 0 : Math.round((total * 100) / spent),
    };
  });
  return { month, expenses, spent, remaining, overspent: remaining !== null && remaining < 0, byCategory };
}
