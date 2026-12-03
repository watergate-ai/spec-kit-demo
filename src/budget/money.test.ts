import { describe, expect, it } from 'vitest';
import { formatAmountInput, formatMoney, parseAmount, subtractGrosz, sumGrosz, toGrosz, type Grosz } from './money';
import { g, plain } from './testUtil';

const val = (text: string) => {
  const r = parseAmount(text);
  return r.ok ? r.value : r.error;
};

describe('parseAmount', () => {
  it('accepts dot and comma decimals', () => {
    expect(val('25.50')).toBe(2550);
    expect(val('25,50')).toBe(2550);
    expect(val('10')).toBe(1000);
    expect(val(' 7,5 ')).toBe(750);
    expect(val('1000000')).toBe(100_000_000);
    expect(val('0,01')).toBe(1);
  });
  it('rejects invalid input with the right code', () => {
    expect(val('')).toBe('empty');
    expect(val('   ')).toBe('empty');
    expect(val('0')).toBe('notPositive');
    expect(val('0,00')).toBe('notPositive');
    expect(val('-5')).toBe('notPositive');
    expect(val('abc')).toBe('notNumber');
    expect(val('25 zł')).toBe('notNumber');
    expect(val('1 000')).toBe('notNumber');
    expect(val('+5')).toBe('notNumber');
    expect(val('.5')).toBe('notNumber');
    expect(val('10.999')).toBe('tooPrecise');
    expect(val('1000000,01')).toBe('tooLarge');
    expect(val('99999999999999999999')).toBe('tooLarge');
  });
  it('sums 0.1 + 0.2 exactly', () => {
    const a = parseAmount('0.1');
    const b = parseAmount('0.2');
    if (!a.ok || !b.ok) throw new Error('parse');
    const total = sumGrosz([a.value, b.value]);
    expect(total).toBe(30);
    expect(plain(formatMoney(total))).toBe('0,30 zł');
  });
});

describe('formatMoney', () => {
  it('formats pl-PL currency', () => {
    expect(plain(formatMoney(sumGrosz([])))).toBe('0,00 zł');
    expect(plain(formatMoney(g(3550)))).toBe('35,50 zł');
    expect(plain(formatMoney(subtractGrosz(g(1000), g(1500))))).toBe('-5,00 zł');
    expect(plain(formatMoney(g(100000)))).toBe('1000,00 zł');
    expect(plain(formatMoney(g(1000000)))).toBe('10 000,00 zł');
  });
});

describe('sum / subtract / toGrosz', () => {
  it('handles empty and negative', () => {
    expect(sumGrosz([])).toBe(0);
    expect(subtractGrosz(g(1000), g(1500))).toBe(-500);
  });
  it('toGrosz boundaries', () => {
    expect(toGrosz(1)).toBe(1);
    expect(toGrosz(100_000_000)).toBe(100_000_000);
    for (const bad of [0, -1, 1.5, 100_000_001, NaN]) expect(toGrosz(bad)).toBeNull();
  });
  it('exact integer sum', () => {
    const xs: Grosz[] = Array.from({ length: 1000 }, () => g(1));
    expect(sumGrosz(xs)).toBe(1000);
  });
});

describe('formatAmountInput', () => {
  it('formats normal, smallest and max amounts', () => {
    expect(formatAmountInput(g(2550))).toBe('25,50');
    expect(formatAmountInput(g(5))).toBe('0,05');
    expect(formatAmountInput(g(100_000_000))).toBe('1000000,00');
  });
  it('round-trips through parseAmount', () => {
    for (const n of [1, 5, 99, 100, 2550, 100_000_000]) expect(val(formatAmountInput(g(n)))).toBe(n);
  });
});
