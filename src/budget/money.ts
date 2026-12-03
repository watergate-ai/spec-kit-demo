export type Grosz = number & { readonly __brand: 'Grosz' };

const MAX = 100_000_000;
/** 1 000 000,00 zł */
export const MAX_AMOUNT = MAX as Grosz;

/** Validated stored amount: integer in 1…MAX_AMOUNT, else null. */
export function toGrosz(n: number): Grosz | null {
  return Number.isInteger(n) && n >= 1 && n <= MAX ? (n as Grosz) : null;
}

export type AmountError = 'empty' | 'notPositive' | 'notNumber' | 'tooPrecise' | 'tooLarge';

export function parseAmount(
  text: string,
): { ok: true; value: Grosz } | { ok: false; error: AmountError } {
  const t = text.trim();
  if (t === '') return { ok: false, error: 'empty' };
  if (t.startsWith('-')) return { ok: false, error: 'notPositive' };
  const loose = /^(\d+)(?:[.,](\d+))?$/.exec(t);
  if (loose && (loose[2]?.length ?? 0) > 2) return { ok: false, error: 'tooPrecise' };
  const m = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(t);
  if (!m) return { ok: false, error: 'notNumber' };
  const intPart = m[1].replace(/^0+(?=\d)/, '');
  if (intPart.length > 9) return { ok: false, error: 'tooLarge' };
  const value = Number(intPart) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  if (value === 0) return { ok: false, error: 'notPositive' };
  if (value > MAX) return { ok: false, error: 'tooLarge' };
  return { ok: true, value: value as Grosz };
}

/** Plain editable text for an amount (e.g. 2550 → "25,50"); integer math only. */
export function formatAmountInput(amount: Grosz): string {
  const zl = Math.floor(amount / 100);
  const gr = amount % 100;
  return `${zl},${String(gr).padStart(2, '0')}`;
}

const currency = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });

export function formatMoney(amount: Grosz): string {
  return currency.format(amount / 100);
}

export function sumGrosz(amounts: readonly Grosz[]): Grosz {
  return amounts.reduce((a, b) => a + b, 0) as Grosz;
}

export function subtractGrosz(a: Grosz, b: Grosz): Grosz {
  return (a - b) as Grosz;
}
