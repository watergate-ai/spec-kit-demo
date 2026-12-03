import { toGrosz, type Grosz } from './money';

/** Test helper: a valid stored amount, or throw. */
export function g(n: number): Grosz {
  const v = toGrosz(n);
  if (v === null) throw new Error(`invalid grosz ${n}`);
  return v;
}

/** Collapse U+00A0 / U+202F to a plain space (Intl output varies by ICU version). */
export const plain = (s: string) => s.replace(/[  ]/g, ' ');
