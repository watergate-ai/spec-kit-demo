# Data Model: Monthly Student Budget Tracker

All amounts are integer grosz (Constitution VII). Types live in `src/budget/`; function signatures are
in [contracts/budget-core.md](contracts/budget-core.md), the stored shape in
[contracts/storage.md](contracts/storage.md).

## Value types

| Type | Definition | Rules |
|------|------------|-------|
| `Grosz` | `number & { readonly __brand: 'Grosz' }` | Safe integer. Stored amounts: `1 ≤ g ≤ 100 000 000` (0,01 – 1 000 000,00 zł). Derived values (spent, remaining) may be 0 or negative. Created only by `parseAmount`, `toGrosz` (validated integer) or arithmetic helpers in `money.ts`. |
| `LocalDate` | `string` in `YYYY-MM-DD` | Real calendar date, local, no time or zone. |
| `Category` | `'food' \| 'transport' \| 'education' \| 'other'` | Fixed set and order. Polish labels: jedzenie, transport, edukacja, inne. |

## Entities

### Budget

- `budget: Grosz | null` — `null` until first set (no-budget empty state).
- Validation (FR-002): `parseAmount` succeeds (positive, ≤ 2 decimals, ≤ 1 000 000 PLN). On failure the
  previous value is kept.
- One value, applies to whichever month is current; replaced on change.

### Expense

| Field | Type | Validation (FR-003/004) |
|-------|------|------------------------|
| `id` | `string` | Non-empty, unique within the document. Generated, never shown. |
| `description` | `string` | Trimmed; length 1–100 (JavaScript `string.length`). |
| `amount` | `Grosz` | `parseAmount` rules (see Budget). |
| `date` | `LocalDate` | Valid date; `firstOfMonth(today) ≤ date ≤ today` **at entry time only**. |
| `category` | `Category` | One of the four. |

- Expenses from earlier months stay stored (FR-011); on load the date rule is relaxed to "valid
  `LocalDate`" because past-month and (after clock changes) other dates are legitimate history.
- Identical content is allowed; identity is the `id`.

### TrackerState (persisted)

```text
{ budget: Grosz | null, expenses: Expense[] }   // expenses in insertion order
```

### MonthlySummary (derived, never stored)

| Field | Meaning |
|-------|---------|
| `month` | `YYYY-MM` of today |
| `expenses` | Expenses with `date` in `month`, sorted by `date` desc, then insertion order desc (newest added first) |
| `spent: Grosz` | Exact integer sum of `expenses[].amount` |
| `remaining: Grosz \| null` | `budget − spent` (may be negative); `null` when budget is `null` |
| `overspent: boolean` | `remaining !== null && remaining < 0` |
| `byCategory` | 4 rows in fixed order: `{ category, total: Grosz, ratio: number (0–1, exact) = total / spent, percent: integer = Math.round(total × 100 / spent) }`, each rounded independently (the four may total 98–102); `ratio = percent = 0` when `spent = 0` |

## Form input (UI boundary)

Raw strings from the forms are validated into the entities above:

```text
ExpenseInput = { description: string, amount: string, date: string, category: string }
validateExpenseInput(input, today) → { ok: true, value: Omit<Expense,'id'> }
                                   | { ok: false, errors: Partial<Record<field, ErrorCode>> }
```

All failing fields are reported at once so each gets its own message.

### Error codes → Polish messages (owned by `src/tracker/text.ts`)

| Field | Code | Message |
|-------|------|---------|
| amount/budget | `empty` | Podaj kwotę. |
| amount/budget | `notPositive` | Kwota musi być większa od zera. |
| amount/budget | `notNumber` | Wpisz liczbę, np. 25,50. |
| amount/budget | `tooPrecise` | Kwota może mieć najwyżej dwa miejsca po przecinku. |
| amount/budget | `tooLarge` | Kwota nie może przekraczać 1 000 000 zł. |
| description | `empty` | Podaj opis wydatku. |
| description | `tooLong` | Opis może mieć najwyżej 100 znaków. |
| date | `invalid` | Podaj poprawną datę. |
| date | `future` | Data nie może być późniejsza niż dzisiaj. |
| date | `otherMonth` | Data musi przypadać w bieżącym miesiącu. |
| category | `invalid` | Wybierz kategorię. |

## State transitions (reducer `src/budget/state.ts`)

| Action | Precondition (checked before dispatch) | Effect |
|--------|----------------------------------------|--------|
| `setBudget { amount: Grosz }` | `parseAmount` ok | `budget = amount` |
| `addExpense { expense: Expense }` | `validateExpenseInput` ok, id generated | append to `expenses` |
| `deleteExpense { id }` | — | remove the expense with that `id` (no-op if absent) |

Each successful action triggers `saveState`. Loading happens once on mount via `loadState`:

```text
loadState → { status: 'empty' }                  // no key: start empty, no notice
          | { status: 'ok', state }              // use it
          | { status: 'corrupt' }                // start empty, show notice, do not overwrite until first action
          | { status: 'unavailable' }            // storage throws: start empty, show notice
saveState → true | false                          // false: show "could not save" notice, keep in-memory state
```
