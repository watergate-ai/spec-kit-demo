import { describe, expect, it } from 'vitest';
import type { Expense } from './expense';
import { emptyState, reducer, type TrackerState } from './state';
import { computeSummary } from './summary';
import { g } from './testUtil';

const today = '2026-12-03';
const mk = (id: string, amount = 100): Expense => ({
  id,
  description: 'x',
  amount: g(amount),
  date: today,
  category: 'food',
});

describe('reducer', () => {
  it('sets budget and adds expenses without mutating', () => {
    const s1 = reducer(emptyState, { type: 'setBudget', amount: g(500) });
    const s2 = reducer(s1, { type: 'addExpense', expense: mk('a') });
    expect(s1).not.toBe(emptyState);
    expect(emptyState).toEqual({ budget: null, expenses: [] });
    expect(s2.budget).toBe(500);
    expect(s2.expenses).toHaveLength(1);
    expect(s2.expenses).not.toBe(s1.expenses);
  });
  it('deletes only the matching id among identical content', () => {
    let s = reducer(emptyState, { type: 'addExpense', expense: mk('a') });
    s = reducer(s, { type: 'addExpense', expense: mk('b') });
    s = reducer(s, { type: 'deleteExpense', id: 'a' });
    expect(s.expenses.map((e) => e.id)).toEqual(['b']);
    expect(reducer(s, { type: 'deleteExpense', id: 'zzz' }).expenses).toHaveLength(1);
  });
  it('SC-006: 1000 random add/delete steps keep spent exact', () => {
    let seed = 12345;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    let s: TrackerState = emptyState;
    const model = new Map<string, number>();
    for (let i = 0; i < 1000; i++) {
      if (model.size > 0 && rnd() < 0.4) {
        const ids = [...model.keys()];
        const id = ids[Math.floor(rnd() * ids.length)];
        model.delete(id);
        s = reducer(s, { type: 'deleteExpense', id });
      } else {
        const amount = 1 + Math.floor(rnd() * 99999);
        model.set(`e${i}`, amount);
        s = reducer(s, { type: 'addExpense', expense: mk(`e${i}`, amount) });
      }
      const expected = [...model.values()].reduce((a, b) => a + b, 0);
      expect(computeSummary(s, today).spent).toBe(expected);
    }
  });
});
