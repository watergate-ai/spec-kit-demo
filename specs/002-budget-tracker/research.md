# Research: Monthly Student Budget Tracker

All Technical Context items were resolvable from the spec, constitution v1.0.0 and the existing
feature-001 code; no NEEDS CLARIFICATION remained. Decisions below.

## R1. Dependency on feature 001

- **Decision**: Feature 001 (tokens, Button/Input/Card/Badge/EmptyState, dev-only gallery) and the
  filled constitution existed only as uncommitted files in the main checkout. They were copied
  unchanged into this branch and committed (`c1eb3fc`) before planning; `npm test` (25 tests) and
  `npm run build` pass on that commit.
- **Rationale**: The spec's dependency assumption requires it; planning against absent code would
  produce a wrong plan.
- **Alternatives**: Re-implementing the design system (duplicates work, violates FR-017/018);
  planning blind (unverifiable).

## R2. Tracker vs gallery switching

- **Decision**: Keep `main.tsx`'s existing rule: `import.meta.env.DEV && location.hash.startsWith('#gallery')`
  renders the gallery; everything else renders `<Tracker/>` (replacing the placeholder).
- **Rationale**: FR-018 requires the same access rules as before; the gallery remains excluded from
  production builds. No router needed.
- **Alternatives**: React Router / a tab switch in the UI (new dependency or exposes a dev tool to students).

## R3. State management

- **Decision**: One `useReducer` in `Tracker` over `{ budget: Grosz | null, expenses: Expense[] }`.
  Reducer is a pure function in `src/budget/state.ts`. Ids and validation happen before dispatch, so
  the reducer stays deterministic. After each successful action the new state is saved; the initial
  load never writes (so unreadable stored data is not overwritten until the student changes something).
- **Rationale**: Smallest thing that works; reducer is unit-testable without React (SC-006).
- **Alternatives**: Context/Redux/Zustand (unneeded); saving in a `useEffect` on every state change
  (would write on mount and clobber corrupt data immediately).

## R4. Parsing money text → grosz

- **Decision**: `parseAmount(text)`: trim; must match `^\d+([.,]\d{1,2})?$`; convert by string
  arithmetic (`int * 100 + paddedFraction`), never `parseFloat`. Reject: empty, non-matching
  (letters, `zł`, spaces inside, thousands separators, sign), > 2 decimals, value 0, value >
  1 000 000 PLN (100 000 000 grosz). Each rejection returns a distinct reason code mapped to Polish text.
  Same parser for budget and expense amounts.
- **Rationale**: Constitution VII (explicit rejection at the boundary, no floats); FR-004/005; edge cases.
  A leading `-` is rejected as "must be positive" (checked before the pattern) so the message is precise.
- **Alternatives**: `Number()` then `Math.round(x*100)` (float artefacts, silent rounding);
  `<input type="number">` (locale-dependent comma handling, browser-specific validation).

## R5. Formatting grosz → text

- **Decision**: `formatMoney(g)` = `Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(g / 100)`.
  Verified in Node: `35,50 zł`, `-5,00 zł`, `1000,00 zł`, `1 000 000,00 zł` (separators are
  non-breaking spaces; 4-digit values are not grouped by Polish convention). Tests compare after
  normalising U+00A0/U+202F to a plain space.
- **Rationale**: Native, correct Polish format; `g / 100` happens only at display for integers ≤ 1e11,
  which are exact enough for two-decimal formatting.
- **Alternatives**: Hand-rolled formatter (more code, more bugs). The spec's "−5,00 zł" (U+2212) is an
  example; Intl's hyphen-minus is accepted, and overspending is additionally signalled by a badge (FR-020).

## R6. Dates and "current month"

- **Decision**: `LocalDate` is a `YYYY-MM-DD` string. `todayLocal(now = new Date())` uses
  `getFullYear/getMonth/getDate` (never `toISOString`, which is UTC). Current month = first 7 chars.
  Validity: pattern match + real calendar day (round-trip through `new Date(y, m-1, d)`), then
  `monthStart <= date <= today` by string comparison. The form uses `<input type="date">` with `min`/`max`
  as a hint; the pure validator is authoritative. `Tracker` recomputes today on every render and
  re-renders on `visibilitychange`/`focus` so a month rollover while open is picked up on return.
  Display: `Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })` on a
  local `Date(y, m-1, d)` → "3 grudnia 2026"; month heading "grudzień 2026".
- **Rationale**: FR-010 (no timezone shift), clarified date range, FR-012.
- **Alternatives**: Storing timestamps (timezone shifts); date libraries (dependency).

## R7. Persistence

- **Decision**: Single key `budget-tracker`, JSON `{ version: 1, budget, expenses }`. Read validates the
  whole document (version, types, integer grosz in range, valid date, known category, non-empty
  description ≤ 100, unique ids); any failure → empty state + "corrupt" notice. Missing key → empty state,
  no notice. `getItem`/`setItem`/`JSON.parse` exceptions are caught; a failed save shows a
  "could not save" notice while in-memory state keeps working. Storage is passed in as a parameter
  (defaulting to `window.localStorage`) so tests use an in-memory stand-in.
- **Rationale**: Constitution VI (validated on read), FR-013/014, storage-full edge case.
- **Alternatives**: Per-item salvage of partially corrupt data (more code, no requirement); IndexedDB
  (async, overkill).

## R8. Expense ids

- **Decision**: `Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)`, generated in
  `Tracker` before dispatch; uniqueness re-checked on load.
- **Rationale**: Works in every context; `crypto.randomUUID` is unavailable on plain-HTTP non-localhost
  origins (e.g. testing on a phone via LAN IP).
- **Alternatives**: `crypto.randomUUID` (context restriction); incrementing counter stored in the
  document (extra state to migrate).

## R9. Category breakdown shares

- **Decision**: Per category: `total` (grosz), exact `ratio = total / spent` for bar width, and
  `percent = Math.round(total * 100 / spent)` for the label. Independent rounding can sum to 99–102%,
  which the spec allows ("by more than rounding allows"). Fixed order: food, transport, education, other.
  When spent is 0 the breakdown shows the empty state instead of bars.
- **Rationale**: Simplest rule satisfying the edge case.
- **Alternatives**: Largest-remainder rounding to force exactly 100% (more code, not required).

## R10. Missing shared components

- **Decision**: Add `Select` (labelled native `<select>`, same label/hint/error/aria pattern as `Input`)
  and `ProportionBar` (label + numeric text + decorative bar, bar `aria-hidden`, width set by inline
  percentage) to `src/components/`, with gallery sections added after the existing ones (existing sections
  untouched). Badge (`error` tone) marks overspending; EmptyState covers the three empty states.
- **Rationale**: Spec assumption "missing pattern → shared design system"; Constitution III/IV; FR-020
  (numbers carry meaning, bar is redundant visual).
- **Alternatives**: Radio group for category (4 options OK, but more vertical space at 375px and a new
  pattern anyway); native `<meter>` (inconsistent cross-browser styling).

## R11. Testing approach for UI

- **Decision**: No DOM-testing dependency. Pure logic carries all FR-022 tests. UI/keyboard/375px/network
  checks are the quickstart scenarios, runnable by hand or via Playwright MCP against `npm run dev`.
- **Rationale**: Constitution I (no new deps without need); same approach as feature 001.
- **Alternatives**: jsdom + Testing Library (two new dev dependencies for checks a quickstart already covers).
