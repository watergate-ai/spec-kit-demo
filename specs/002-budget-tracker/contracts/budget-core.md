# Contract: Budget core (`src/budget/`)

Pure TypeScript, no React. Every function here is covered by Vitest (Constitution VIII). Types are
defined in [../data-model.md](../data-model.md). Signatures are the contract; internals may change.

## money.ts

```ts
type Grosz = number & { readonly __brand: 'Grosz' };
const MAX_AMOUNT: Grosz;                       // 100_000_000 (1 000 000,00 zł)

function toGrosz(n: number): Grosz | null;   // integer in 1…MAX_AMOUNT, else null (used by storage)

type AmountError = 'empty' | 'notPositive' | 'notNumber' | 'tooPrecise' | 'tooLarge';
function parseAmount(text: string): { ok: true; value: Grosz } | { ok: false; error: AmountError };
function formatMoney(amount: Grosz): string;   // pl-PL currency, e.g. "35,50 zł"
function sumGrosz(amounts: readonly Grosz[]): Grosz;
function subtractGrosz(a: Grosz, b: Grosz): Grosz;
```

`parseAmount` rules, in order:

1. Trim. Empty → `empty`.
2. Starts with `-` → `notPositive`.
3. Matches `^\d+([.,]\d+)?$` but fraction has > 2 digits → `tooPrecise`.
4. Does not match `^\d+([.,]\d{1,2})?$` → `notNumber` (covers `abc`, `25 zł`, `1 000`, `1.000,00`, `+5`, `.5`).
5. Value = integer part × 100 + fraction padded to 2 digits (string arithmetic; integer part longer than
   9 digits → `tooLarge` before conversion to avoid precision loss).
6. Value 0 → `notPositive`; value > `MAX_AMOUNT` → `tooLarge`.

Required test cases include: `"25.50"`→2550, `"25,50"`→2550, `"10"`→1000, `" 7,5 "`→750, `"0.1"`+`"0.2"`
summed → 30 formatted `"0,30 zł"`, `""`, `"0"`, `"0,00"`, `"-5"`, `"abc"`, `"25 zł"`, `"10.999"`,
`"1000000"`→ok, `"1000000,01"`→`tooLarge`. `formatMoney` (Intl `pl-PL` PLN; compare after normalising
U+00A0/U+202F to a space, research.md R5; the minus is `-`): 0 → `"0,00 zł"`, 3550 → `"35,50 zł"`, −500 → `"-5,00 zł"`,
100000 → `"1000,00 zł"`, 1000000 → `"10 000,00 zł"`. `sumGrosz([])` → 0; `subtractGrosz` may return
negative (1000 − 1500 → −500). `toGrosz`: 1 and 100 000 000 ok; 0, −1, 1.5, 100 000 001 → null.

## dates.ts

```ts
type LocalDate = string;                        // YYYY-MM-DD
function todayLocal(now?: Date): LocalDate;     // local getters, never toISOString
function monthOf(date: LocalDate): string;      // "YYYY-MM"
function firstOfMonth(date: LocalDate): LocalDate; // "YYYY-MM-01"
function isValidLocalDate(text: string): text is LocalDate;
type DateError = 'invalid' | 'future' | 'otherMonth';
function checkExpenseDate(text: string, today: LocalDate): DateError | null;
function formatDate(date: LocalDate): string;   // "3 grudnia 2026"
function formatMonth(month: string): string;    // "grudzień 2026"
```

Required test cases: 1st of month and today accepted; tomorrow → `future`; last day of previous month →
`otherMonth` (including when today is the 1st); `2026-02-30`, `2026-13-01`, `""` → `invalid`; leap day
`2028-02-29` valid; `todayLocal(new Date(2026, 11, 31, 23, 59))` → `"2026-12-31"`.

## expense.ts

```ts
const categories: readonly ['food', 'transport', 'education', 'other'];
type Category = (typeof categories)[number];
type Expense = { id: string; description: string; amount: Grosz; date: LocalDate; category: Category };
type ExpenseInput = { description: string; amount: string; date: string; category: string };
type ExpenseErrors = Partial<{
  description: 'empty' | 'tooLong';
  amount: AmountError;
  date: DateError;
  category: 'invalid';
}>;
function validateExpenseInput(input: ExpenseInput, today: LocalDate):
  { ok: true; value: Omit<Expense, 'id'> } | { ok: false; errors: ExpenseErrors };
```

Description is trimmed before length checks and stored trimmed.

## summary.ts

```ts
type CategoryRow = { category: Category; total: Grosz; ratio: number; percent: number };
type MonthlySummary = {
  month: string; expenses: Expense[]; spent: Grosz;
  remaining: Grosz | null; overspent: boolean; byCategory: CategoryRow[];
};
function computeSummary(state: TrackerState, today: LocalDate): MonthlySummary;
```

Required test cases: SC-001 (100 / 25,50 / 10 → spent 3550, remaining 6450); no budget → `remaining`
null; overspend → negative remaining and `overspent`; previous-month expenses excluded; 30 food + 10
transport → 75 % / 25 % / 0 / 0; sort order newest date first, ties newest-added first.

## state.ts

```ts
type TrackerState = { budget: Grosz | null; expenses: Expense[] };
type Action =
  | { type: 'setBudget'; amount: Grosz }
  | { type: 'addExpense'; expense: Expense }
  | { type: 'deleteExpense'; id: string };
const emptyState: TrackerState;
function reducer(state: TrackerState, action: Action): TrackerState;  // pure, returns new objects
```

Required test cases: delete removes only the matching id among identical-content expenses; SC-006 —
1 000 seeded random add/delete steps, after each step `computeSummary(...).spent` equals an
independently maintained integer sum of the remaining current-month expenses.

## storage.ts

See [storage.md](storage.md).

```ts
type LoadResult =
  | { status: 'empty' } | { status: 'ok'; state: TrackerState }
  | { status: 'corrupt' } | { status: 'unavailable' };
function loadState(storage?: Storage): LoadResult;
function saveState(state: TrackerState, storage?: Storage): boolean;
```
