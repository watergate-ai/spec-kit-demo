import { describe, expect, it } from 'vitest';
import type { Category, Expense } from './expense';
import type { TrackerState } from './state';
import { computeSummary } from './summary';
import { g } from './testUtil';

const today = '2026-12-03';
const ex = (id: string, amount: number, date = today, category: Category = 'food'): Expense => ({
  id,
  description: id,
  amount: g(amount),
  date,
  category,
});
const st = (budget: number | null, expenses: Expense[]): TrackerState => ({
  budget: budget === null ? null : g(budget),
  expenses,
});

describe('computeSummary', () => {
  it('SC-001: 100 / 25,50 / 10', () => {
    const s = computeSummary(st(10000, [ex('a', 2550), ex('b', 1000)]), today);
    expect(s.spent).toBe(3550);
    expect(s.remaining).toBe(6450);
    expect(s.overspent).toBe(false);
  });
  it('no budget → remaining null', () => {
    const s = computeSummary(st(null, [ex('a', 100)]), today);
    expect(s.remaining).toBeNull();
    expect(s.overspent).toBe(false);
  });
  it('overspend → negative remaining', () => {
    const s = computeSummary(st(1000, [ex('a', 1500)]), today);
    expect(s.remaining).toBe(-500);
    expect(s.overspent).toBe(true);
  });
  it('exactly spent is not overspent', () => {
    const s = computeSummary(st(1000, [ex('a', 1000)]), today);
    expect(s.remaining).toBe(0);
    expect(s.overspent).toBe(false);
  });
  it('excludes other months', () => {
    const s = computeSummary(st(1000, [ex('a', 500, '2026-11-30'), ex('b', 100)]), today);
    expect(s.spent).toBe(100);
    expect(s.expenses.map((e) => e.id)).toEqual(['b']);
  });
  it('breakdown 75/25/0/0 in fixed order', () => {
    const s = computeSummary(st(null, [ex('a', 3000, today, 'food'), ex('b', 1000, today, 'transport')]), today);
    expect(s.byCategory.map((r) => [r.category, r.total, r.percent])).toEqual([
      ['food', 3000, 75],
      ['transport', 1000, 25],
      ['education', 0, 0],
      ['other', 0, 0],
    ]);
    expect(s.byCategory[0].ratio).toBe(0.75);
  });
  it('rounds percents independently', () => {
    const s = computeSummary(
      st(null, [ex('a', 100, today, 'food'), ex('b', 100, today, 'transport'), ex('c', 100, today, 'education')]),
      today,
    );
    expect(s.byCategory.map((r) => r.percent)).toEqual([33, 33, 33, 0]);
  });
  it('zero spent → zero ratios', () => {
    const s = computeSummary(st(null, []), today);
    expect(s.byCategory.every((r) => r.ratio === 0 && r.percent === 0)).toBe(true);
  });
  it('sorts newest date first, ties newest-added first', () => {
    const s = computeSummary(
      st(null, [ex('a', 1, '2026-12-01'), ex('b', 1, '2026-12-03'), ex('c', 1, '2026-12-03'), ex('d', 1, '2026-12-02')]),
      today,
    );
    expect(s.expenses.map((e) => e.id)).toEqual(['c', 'b', 'd', 'a']);
  });
});
