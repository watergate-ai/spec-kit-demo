/** `YYYY-MM-DD`, a real local calendar date. */
export type LocalDate = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function todayLocal(now: Date = new Date()): LocalDate {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const monthOf = (date: LocalDate): string => date.slice(0, 7);
export const firstOfMonth = (date: LocalDate): LocalDate => `${monthOf(date)}-01`;

export function isValidLocalDate(text: string): text is LocalDate {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

export type DateError = 'invalid' | 'future' | 'otherMonth';

export function checkExpenseDate(text: string, today: LocalDate): DateError | null {
  if (!isValidLocalDate(text)) return 'invalid';
  if (text > today) return 'future';
  if (monthOf(text) !== monthOf(today)) return 'otherMonth';
  return null;
}

const dayFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' });

function toDate(date: LocalDate): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** e.g. "3 grudnia 2026" */
export const formatDate = (date: LocalDate): string => dayFormat.format(toDate(date));

/** `month` is `YYYY-MM`; e.g. "grudzień 2026" */
export const formatMonth = (month: string): string => monthFormat.format(toDate(`${month}-01`));
