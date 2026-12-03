# Implementation Plan: Monthly Student Budget Tracker

**Branch**: `002-budget-tracker` (spec directory; work happens on `cez/f01b8fa9`) | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-budget-tracker/spec.md`

## Summary

A single-page, Polish-language budget tracker that replaces the starter placeholder as the default
view, while the development-only design-system gallery stays reachable at `#gallery` exactly as
before. All money is integer grosz. All financial and validation logic lives in pure, unit-tested
TypeScript modules under `src/budget/` (parse/format money, local-date rules, expense validation,
monthly summary, versioned `localStorage` persistence, state reducer). The UI under `src/tracker/`
is a thin React layer composed from the shared design-system components; two missing patterns
(a labelled select for the category and a proportional bar for the breakdown) are added to the
shared design system in `src/components/` and documented in new gallery sections rather than styled
locally. No dependencies are added.

## Technical Context

**Language/Version**: TypeScript ~5.8 (`strict`), React 19, ES2022

**Primary Dependencies**: None added. Existing: react, react-dom, vite, vitest

**Storage**: Browser `localStorage`, one versioned JSON document under key `budget-tracker`
(see [contracts/storage.md](contracts/storage.md))

**Testing**: Vitest in the Node environment (as feature 001). Pure modules are tested directly;
storage is tested against an injected in-memory `Storage` stand-in, so no jsdom or DOM-testing
dependency is needed. UI, keyboard and 375px behaviour are verified via [quickstart.md](quickstart.md)
(manual or Playwright MCP against `npm run dev`)

**Target Platform**: Modern evergreen browsers; 375px phone width up to desktop (1280px+)

**Project Type**: Single-page web application (frontend only)

**Performance Goals**: Figures update in the same render as the action (SC-003 < 1 s); summary is
O(n) over stored expenses, trivial for a student's volume

**Constraints**: Offline, no network, no accounts; integer grosz; Polish UI text (`lang="pl"` is
already set in `index.html`); tokens-only styling enforced by the existing `tokens.test.ts`;
keyboard-operable; no horizontal scroll at 375px

**Scale/Scope**: 1 screen, 6 tracker components (`Tracker` page + 5 sections), 2 new shared components, ~6 pure modules with tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How the plan satisfies it |
|-----------|--------|---------------------------|
| I. Simplicity First | PASS | No new dependencies, no router (hash check already exists), no state library: `useReducer` + one storage module |
| II. Strict TypeScript | PASS | `strict` unchanged; branded `Grosz` type and string-literal `Category`/`LocalDate` types; `npm run build` gates completion |
| III. Reusable UI Components | PASS | Tracker uses Button/Input/Card/Badge/EmptyState; new Select and ProportionBar go into `src/components/` with a contract; components receive computed values via props and do no money math |
| IV. Single Source of Design Tokens | PASS | `tracker.css` and new component CSS use only `var(--…)`; existing `tokens.test.ts` scans every `src/**/*.css`/`.tsx` so violations fail `npm test` |
| V. Keyboard Accessibility | PASS | Native `form`/`input`/`select`/`button`; errors via `Input`'s `aria-describedby`; delete buttons get `aria-label` naming the expense; keyboard path in quickstart |
| VI. Local-Only Data | PASS | Only `localStorage`; versioned document validated on read; corrupt/unknown data falls back to empty with a notice; no network code |
| VII. Integer Grosz Amounts | PASS | `Grosz` branded integer in state, storage and math; text→grosz only in `parseAmount` (string arithmetic, explicit rejection), grosz→text only in `formatMoney` |
| VIII. Tested Financial Calculations | PASS | `money`, `summary`, `expense` validation, `dates`, `storage` and `state` each have Vitest suites incl. 100/25.50/10, zero, negative, over-precision, range, month boundaries and a 1 000-step randomised add/delete check (SC-006) |

Post-design re-check (after Phase 1): unchanged, all PASS. No complexity violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-budget-tracker/
├── plan.md              # This file
├── research.md          # Phase 0 decisions
├── data-model.md        # Entities, validation, state transitions
├── quickstart.md        # Validation guide
├── contracts/
│   ├── budget-core.md   # Pure module API (src/budget/)
│   ├── storage.md       # localStorage document schema v1
│   ├── components.md    # New shared components: Select, ProportionBar
│   └── ui.md            # Screen structure, Polish copy, a11y contract
└── tasks.md             # Phase 2 (/speckit-tasks, not created here)
```

### Source Code (repository root)

```text
src/
├── main.tsx                 # CHANGED: default view renders <Tracker/>; #gallery branch untouched
│                            # (index.html: CHANGED only <title> to Polish, FR-001)
├── budget/                  # NEW pure logic, no React, no DOM (except injected Storage)
│   ├── money.ts             # Grosz type, toGrosz, parseAmount, formatMoney, sumGrosz, subtractGrosz, MAX_AMOUNT
│   ├── money.test.ts
│   ├── dates.ts             # LocalDate, todayLocal, monthOf, firstOfMonth, isValidLocalDate, checkExpenseDate, formatDate, formatMonth
│   ├── dates.test.ts
│   ├── expense.ts           # Category, Expense, validateExpenseInput, validateBudgetInput
│   ├── expense.test.ts
│   ├── summary.ts           # computeSummary (spent, remaining, per-category totals/shares)
│   ├── summary.test.ts
│   ├── storage.ts           # loadState / saveState (versioned, validated)
│   ├── storage.test.ts
│   ├── state.ts             # reducer: setBudget, addExpense, deleteExpense
│   └── state.test.ts        # incl. 1 000-step randomised add/delete (SC-006)
├── tracker/                 # NEW UI layer (Polish)
│   ├── Tracker.tsx          # page: owns reducer, today, persistence effect, notices
│   ├── BudgetForm.tsx
│   ├── ExpenseForm.tsx
│   ├── ExpenseList.tsx
│   ├── SummaryCard.tsx
│   ├── Breakdown.tsx
│   ├── text.ts              # all Polish copy and category labels in one place
│   └── tracker.css          # layout only, tokens only
├── components/              # shared design system (feature 001)
│   ├── Select.tsx           # NEW: labelled native select, same field pattern as Input
│   ├── ProportionBar.tsx    # NEW: labelled proportional bar (meter) with numeric text
│   └── components.css       # CHANGED: styles for the two new components
├── gallery/
│   └── sections.tsx         # CHANGED (additive only): Select and Proportion bar sections
└── design/                  # unchanged
```

**Structure Decision**: Single frontend project. Logic/UI split is `src/budget/` (pure, tested) vs
`src/tracker/` (React). Shared visual building blocks stay in `src/components/` so the gallery
documents everything the tracker uses. Existing gallery sections, tokens and component behaviour
are not modified.

## Complexity Tracking

No constitution violations; nothing to justify.
