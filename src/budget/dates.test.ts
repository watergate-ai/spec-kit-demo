import { describe, expect, it } from 'vitest';
import {
  checkExpenseDate,
  firstOfMonth,
  formatDate,
  formatMonth,
  isValidLocalDate,
  monthOf,
  todayLocal,
} from './dates';

describe('checkExpenseDate', () => {
  it('accepts the 1st and today', () => {
    expect(checkExpenseDate('2026-12-01', '2026-12-03')).toBeNull();
    expect(checkExpenseDate('2026-12-03', '2026-12-03')).toBeNull();
  });
  it('rejects future and other months', () => {
    expect(checkExpenseDate('2026-12-04', '2026-12-03')).toBe('future');
    expect(checkExpenseDate('2026-11-30', '2026-12-03')).toBe('otherMonth');
    expect(checkExpenseDate('2026-11-30', '2026-12-01')).toBe('otherMonth');
  });
  it('rejects invalid dates', () => {
    for (const bad of ['2026-02-30', '2026-13-01', '']) {
      expect(checkExpenseDate(bad, '2026-12-03')).toBe('invalid');
    }
  });
});

describe('helpers', () => {
  it('leap day', () => {
    expect(isValidLocalDate('2028-02-29')).toBe(true);
    expect(isValidLocalDate('2026-02-29')).toBe(false);
  });
  it('todayLocal uses local getters', () => {
    expect(todayLocal(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
  it('month helpers', () => {
    expect(firstOfMonth('2026-12-03')).toBe('2026-12-01');
    expect(monthOf('2026-12-03')).toBe('2026-12');
  });
  it('formats Polish', () => {
    expect(formatDate('2026-12-03')).toBe('3 grudnia 2026');
    expect(formatMonth('2026-12')).toBe('grudzień 2026');
  });
});
