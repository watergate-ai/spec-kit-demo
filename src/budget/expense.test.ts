import { describe, expect, it } from 'vitest';
import { validateBudgetInput, validateExpenseInput, type ExpenseInput } from './expense';

const today = '2026-12-03';
const ok: ExpenseInput = { description: 'Obiad', amount: '12,50', date: today, category: 'food' };

describe('validateExpenseInput', () => {
  it('accepts valid input and trims description', () => {
    const r = validateExpenseInput({ ...ok, description: '  Obiad  ' }, today);
    expect(r).toEqual({
      ok: true,
      value: { description: 'Obiad', amount: 1250, date: today, category: 'food' },
    });
  });
  it('description rules', () => {
    const err = (description: string) => {
      const r = validateExpenseInput({ ...ok, description }, today);
      return r.ok ? null : r.errors.description;
    };
    expect(err('')).toBe('empty');
    expect(err('   ')).toBe('empty');
    expect(err('x'.repeat(101))).toBe('tooLong');
    expect(err('x'.repeat(100))).toBeNull();
    expect(err(' ' + 'x'.repeat(100) + ' ')).toBeNull();
  });
  it('amount, date and category errors', () => {
    const errs = (patch: Partial<ExpenseInput>) => {
      const r = validateExpenseInput({ ...ok, ...patch }, today);
      return r.ok ? {} : r.errors;
    };
    expect(errs({ amount: '' }).amount).toBe('empty');
    expect(errs({ amount: '0' }).amount).toBe('notPositive');
    expect(errs({ amount: 'abc' }).amount).toBe('notNumber');
    expect(errs({ amount: '1,999' }).amount).toBe('tooPrecise');
    expect(errs({ amount: '2000000' }).amount).toBe('tooLarge');
    expect(errs({ date: '2026-12-04' }).date).toBe('future');
    expect(errs({ date: '2026-11-30' }).date).toBe('otherMonth');
    expect(errs({ date: 'x' }).date).toBe('invalid');
    expect(errs({ category: 'cars' }).category).toBe('invalid');
  });
  it('reports multiple errors at once', () => {
    const r = validateExpenseInput({ description: '', amount: '-1', date: '', category: '' }, today);
    expect(r).toEqual({
      ok: false,
      errors: { description: 'empty', amount: 'notPositive', date: 'invalid', category: 'invalid' },
    });
  });
});

describe('validateBudgetInput', () => {
  it('validates like an amount', () => {
    expect(validateBudgetInput('100')).toEqual({ ok: true, value: 10000 });
    expect(validateBudgetInput('0')).toEqual({ ok: false, error: 'notPositive' });
    expect(validateBudgetInput('x')).toEqual({ ok: false, error: 'notNumber' });
  });
});
