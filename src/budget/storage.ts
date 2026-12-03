import { isValidLocalDate } from './dates';
import { isCategory, MAX_DESCRIPTION, type Expense } from './expense';
import { toGrosz } from './money';
import type { TrackerState } from './state';

export const STORAGE_KEY = 'budget-tracker';
const VERSION = 1;

export type LoadResult =
  | { status: 'empty' }
  | { status: 'ok'; state: TrackerState }
  | { status: 'corrupt' }
  | { status: 'unavailable' };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function parseExpense(raw: unknown): Expense | null {
  if (!isRecord(raw)) return null;
  const { id, description, amount, date, category } = raw;
  if (typeof id !== 'string' || id === '') return null;
  if (typeof description !== 'string') return null;
  const trimmed = description.trim();
  if (trimmed.length < 1 || trimmed.length > MAX_DESCRIPTION) return null;
  const grosz = typeof amount === 'number' ? toGrosz(amount) : null;
  if (grosz === null) return null;
  if (typeof date !== 'string' || !isValidLocalDate(date)) return null;
  if (typeof category !== 'string' || !isCategory(category)) return null;
  return { id, description: trimmed, amount: grosz, date, category };
}

export function loadState(storage: Storage = localStorage): LoadResult {
  let text: string | null;
  try {
    text = storage.getItem(STORAGE_KEY);
  } catch {
    return { status: 'unavailable' };
  }
  if (text === null) return { status: 'empty' };

  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    return { status: 'corrupt' };
  }
  if (!isRecord(doc) || doc.version !== VERSION || !Array.isArray(doc.expenses)) {
    return { status: 'corrupt' };
  }
  let budget: TrackerState['budget'] = null;
  if (doc.budget !== null) {
    budget = typeof doc.budget === 'number' ? toGrosz(doc.budget) : null;
    if (budget === null) return { status: 'corrupt' };
  }
  const expenses: Expense[] = [];
  const ids = new Set<string>();
  for (const raw of doc.expenses) {
    const e = parseExpense(raw);
    if (e === null || ids.has(e.id)) return { status: 'corrupt' };
    ids.add(e.id);
    expenses.push(e);
  }
  return { status: 'ok', state: { budget, expenses } };
}

export function saveState(state: TrackerState, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: VERSION, budget: state.budget, expenses: state.expenses }),
    );
    return true;
  } catch {
    return false;
  }
}
