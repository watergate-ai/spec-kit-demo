import type { Expense } from './expense';
import type { Grosz } from './money';

export type TrackerState = { budget: Grosz | null; expenses: Expense[] };

export type Action =
  | { type: 'setBudget'; amount: Grosz }
  | { type: 'addExpense'; expense: Expense }
  | { type: 'deleteExpense'; id: string };

export const emptyState: TrackerState = { budget: null, expenses: [] };

export function reducer(state: TrackerState, action: Action): TrackerState {
  switch (action.type) {
    case 'setBudget':
      return { ...state, budget: action.amount };
    case 'addExpense':
      return { ...state, expenses: [...state.expenses, action.expense] };
    case 'deleteExpense':
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.id) };
  }
}
