---

description: "Task list for the Monthly Student Budget Tracker"
---

# Tasks: Monthly Student Budget Tracker

**Input**: Design documents from `/specs/002-budget-tracker/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (budget-core, storage, components, ui), quickstart.md

**Tests**: Included. Constitution VIII and FR-022 require automated tests for all financial calculations and validation; each pure module in `src/budget/` has a Vitest suite. UI, keyboard and 375px behaviour are verified through quickstart.md (no jsdom/DOM-testing dependency, per plan.md).

**Organization**: Grouped by user story. `data-model.md` is the canonical source of field constraints; tasks cite fields as `data-model.md` `Entity.field` instead of restating them.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: US1–US6 from spec.md (user-story phases only)
- All paths are relative to the repository root. Single project: `src/`, tests colocated as `*.test.ts`.

---

## Phase 1: Setup

**Purpose**: Confirm the baseline the feature builds on. No dependencies are added (plan.md).

- [X] T001 Verify feature-001 baseline on this branch: `src/design/`, `src/components/` (Button, Input, Card, Badge, EmptyState), `src/gallery/`, `.specify/memory/constitution.md` filled in (not the blank template); run `npm ci && npm test && npm run build` and record that all pass before any change (research.md R1)
- [X] T002 [P] Confirm `vitest.config.ts` (Node environment) picks up `src/budget/**/*.test.ts` and that `tsconfig` `include` covers `src/budget/` and `src/tracker/`; change only if they do not

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Pure, tested money/date/validation/summary/state logic shared by every story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 [P] Implement `Grosz` brand, `MAX_AMOUNT`, `toGrosz`, `parseAmount` (rules 1–6 in contracts/budget-core.md), `formatMoney` (Intl pl-PL, "35,50 zł"), `sumGrosz`, `subtractGrosz` in `src/budget/money.ts`; amount validity per `data-model.md` `Grosz` and `data-model.md` `Expense.amount`; `as Grosz` brand casts appear only in this file
- [X] T004 [P] Write `src/budget/money.test.ts` covering every required case in contracts/budget-core.md: `parseAmount` (`"25.50"`, `"25,50"`, `"10"`, `" 7,5 "`, `""`, `"0"`, `"0,00"`, `"-5"`, `"abc"`, `"25 zł"`, `"10.999"`, `"1000000"`, `"1000000,01"`, 0.1+0.2 → `"0,30 zł"`); `formatMoney` zero, normal, negative (−500 → `"-5,00 zł"`) and grouping (100000, 1000000), compared after normalising U+00A0/U+202F (research.md R5); `sumGrosz([])` → 0; negative `subtractGrosz`; `toGrosz` boundaries (Constitution VIII)
- [X] T005 [P] Implement `LocalDate`, `todayLocal` (local getters, never `toISOString`), `monthOf`, `firstOfMonth`, `isValidLocalDate`, `checkExpenseDate`, `formatDate`, `formatMonth` in `src/budget/dates.ts`; date rule per `data-model.md` `Expense.date`, format per `data-model.md` `LocalDate`
- [X] T006 [P] Write `src/budget/dates.test.ts` covering required cases: 1st and today accepted, tomorrow → `future`, previous month's last day → `otherMonth` (also when today is the 1st), `2026-02-30`/`2026-13-01`/`""` → `invalid`, leap day `2028-02-29`, `todayLocal(new Date(2026, 11, 31, 23, 59))` → `"2026-12-31"`, `firstOfMonth("2026-12-03")` → `"2026-12-01"`
- [X] T007 Implement `categories`, `Category`, `Expense`, `ExpenseInput`, `ExpenseErrors`, `validateExpenseInput` (reports all failing fields at once; trims description) and `validateBudgetInput` in `src/budget/expense.ts`; constraints per `data-model.md` `Expense.description`, `Expense.amount`, `Expense.date`, `Expense.category`, `Expense.id` and `data-model.md` `Budget.budget` (depends on T003, T005)
- [X] T008 [P] Write `src/budget/expense.test.ts`: valid input; empty/whitespace/101-char description (100 accepted, stored trimmed); every amount error; date errors; invalid category; multiple simultaneous errors; budget validation cases
- [X] T009 Implement `TrackerState`, `Action`, `emptyState`, pure `reducer` (`setBudget`, `addExpense`, `deleteExpense` by id, no-op if absent) in `src/budget/state.ts` per `data-model.md` `TrackerState.budget` and `data-model.md` `TrackerState.expenses` (insertion order) (depends on T007)
- [X] T010 Implement `CategoryRow`, `MonthlySummary`, `computeSummary` in `src/budget/summary.ts` per `data-model.md` `MonthlySummary.month`, `MonthlySummary.expenses` (current-month filter and sort), `MonthlySummary.spent`, `MonthlySummary.remaining`, `MonthlySummary.overspent` and `MonthlySummary.byCategory` (fixed order, exact `ratio`, independently rounded `percent`) (depends on T009)
- [X] T011 [P] Write `src/budget/summary.test.ts`: SC-001 (100 / 25,50 / 10 → spent 3550, remaining 6450), no budget → remaining null, overspend → negative + `overspent`, previous-month expenses excluded, 30 food + 10 transport → 75/25/0/0, three equal categories → 33/33/33/0 (rounded independently), sort order and tie-break
- [X] T012 [P] Write `src/budget/state.test.ts`: delete removes only the matching id among identical-content expenses, reducer returns new objects, and SC-006 seeded 1 000-step random add/delete where `computeSummary(...).spent` equals an independently maintained integer sum after every step (depends on T009, T010)
- [X] T013 [P] Create `src/tracker/text.ts` holding all Polish copy: page title, section headings, labels, buttons, empty-state texts, category labels (jedzenie, transport, edukacja, inne), error-code → message maps from `data-model.md` "Error codes → Polish messages", storage notices from contracts/storage.md (FR-001)
- [X] T014 [P] Create `src/components/Select.tsx` per contracts/components.md (label, options, hint, error; same `ds-field` structure and `aria-describedby`/`aria-invalid` handling as `src/components/Input.tsx`) and add its styles to `src/components/components.css` using tokens only
- [X] T015 [P] Create `src/components/ProportionBar.tsx` per contracts/components.md (visible label + `valueText`, `aria-hidden` bar with width `ratio × 100%` clamped, tokens-only styles appended to `src/components/components.css`; long labels wrap)
- [X] T016 Add "Select" and "Proportion bar" sections after "Empty states" in `src/gallery/sections.tsx` (additive only; Select default/disabled/error, ProportionBar 0 %/middle/100 %, use-when/avoid-when rows per contracts/components.md)
- [X] T017 Create `src/tracker/tracker.css` (layout only: `--size-content-max`, auto-fit card grid, `overflow-wrap: anywhere`, no horizontal scroll at 375px; tokens only so `src/design/tokens.test.ts` passes) and create `src/tracker/Tracker.tsx` skeleton: `useReducer(reducer, emptyState)`, `today` from `todayLocal()`, `<main>` with h1 "Budżet studenta", month subtitle via `formatMonth`, the `role="status"` notice region and the five section `Card`s with headings from `text.ts` (contracts/ui.md "Layout"; depends on T009, T010, T013)
- [X] T018 Change `src/main.tsx` so the default view renders `<Tracker/>` while the dev-only `import.meta.env.DEV && location.hash.startsWith('#gallery')` branch stays untouched (research.md R2; FR-018), and change only the `<title>` in `index.html` to "Budżet studenta" (FR-001; `lang="pl"` already set) (depends on T017)
- [X] T019 Run `npm test && npm run build`; fix failures (checkpoint for Phase 2)

**Checkpoint**: Pure logic tested, shared components exist, app boots into an empty tracker shell.

---

## Phase 3: User Story 1 - Set a budget and see what is left (Priority: P1) 🎯 MVP

**Goal**: Student sets/changes a monthly budget and sees budget, spent and remaining.

**Independent Test**: Set budget 100 PLN with expenses 25,50 and 10 (inject via state while US2 is not built, or after US2) → 35,50 zł spent, 64,50 zł remaining; invalid budgets rejected, previous value kept.

- [X] T020 [P] [US1] Create `src/tracker/SummaryCard.tsx`: definition list "Budżet" / "Wydano" / "Pozostało" using `formatMoney`; no budget → "Pozostało" replaced by `EmptyState` (texts from `text.ts`); overspent → minus sign plus `Badge tone="error"` "Przekroczono budżet" (contracts/ui.md "SummaryCard"; FR-008, FR-015, FR-020)
- [X] T021 [P] [US1] Create `src/tracker/BudgetForm.tsx`: `Input` "Kwota budżetu (zł)" with `inputMode="decimal"`, prefilled with current budget as `25,50`-style text, submit `Button` "Ustaw budżet"/"Zmień budżet" in a `<form noValidate>`; validate with `validateBudgetInput`, show Polish error under the field and keep previous budget on failure (FR-002; `data-model.md` `Budget.budget`)
- [X] T022 [US1] Wire `SummaryCard` and `BudgetForm` into `src/tracker/Tracker.tsx`: `computeSummary(state, today)` feeds the card, `setBudget` dispatch on valid submit (depends on T020, T021)

**Checkpoint**: US1 works standalone (budget set/changed/rejected, remaining updates immediately).

---

## Phase 4: User Story 2 - Add an expense (Priority: P1)

**Goal**: Student adds a validated expense that appears in the list and in the summary.

**Independent Test**: Submit "Obiad", 12,50, today, Jedzenie → listed, spent +12,50 zł; all invalid-field cases show field-level errors and save nothing.

- [X] T023 [P] [US2] Create `src/tracker/ExpenseForm.tsx`: `Input` "Opis", `Input` "Kwota (zł)" (`inputMode="decimal"`), `Input type="date"` "Data" (`min` = `firstOfMonth(today)`, `max` today, default today), `Select` "Kategoria" (default Jedzenie), submit "Dodaj wydatek", `<form noValidate>` so native checks never pre-empt the Polish errors; calls `validateExpenseInput`, shows every field's error, focuses first invalid field; on success clears description/amount, resets date, keeps category, refocuses "Opis" (contracts/ui.md "ExpenseForm"; FR-003–005, FR-019; fields per `data-model.md` `Expense.description`, `Expense.amount`, `Expense.date`, `Expense.category`)
- [X] T024 [P] [US2] Create `src/tracker/ExpenseList.tsx` (read-only part): empty month → `EmptyState` "Brak wydatków w tym miesiącu"; otherwise `<ul>` rows with description, `formatDate` date, category `Badge tone="neutral"`, `formatMoney` amount; long text wraps (FR-008, FR-012, FR-015)
- [X] T025 [US2] Wire `ExpenseForm` and `ExpenseList` into `src/tracker/Tracker.tsx`: generate `Expense.id` (`Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)`, research.md R8; `data-model.md` `Expense.id`) and dispatch `addExpense`; allow adding before a budget is set (depends on T022, T023, T024)

**Checkpoint**: US1 + US2 deliver the SC-001 scenario end to end.

---

## Phase 5: User Story 3 - Delete an expense (Priority: P1)

**Goal**: Immediate, confirmation-free deletion of any listed expense.

**Independent Test**: With 25,50 and 10 expenses delete the 10 → spent 25,50 zł, remaining 74,50 zł; deleting the last one shows the empty list state.

- [X] T026 [US3] Add per-row `Button variant="destructive"` "Usuń" with `aria-label="Usuń wydatek: {opis}, {kwota}, {data}"` to `src/tracker/ExpenseList.tsx`; after deletion move focus to the next item's delete button, else the previous one, else the list heading (contracts/ui.md "ExpenseList"; FR-007, FR-019)
- [X] T027 [US3] Dispatch `deleteExpense { id }` from the list through `src/tracker/Tracker.tsx` (immediate, no dialog, no undo; depends on T026)

**Checkpoint**: Add/delete round trip keeps figures exact.

---

## Phase 6: User Story 4 - See where the money goes (Priority: P2)

**Goal**: Per-category totals with proportional bars and colour-independent labels.

**Independent Test**: 30 PLN food + 10 PLN transport → Jedzenie 30,00 zł (75%), Transport 10,00 zł (25%), others 0,00 zł; no expenses → empty state.

- [X] T028 [P] [US4] Create `src/tracker/Breakdown.tsx`: spent = 0 → `EmptyState` "Brak danych do podziału"; otherwise four `ProportionBar`s in fixed order with `valueText` `"{kwota} ({procent}%)"`, `ratio` from `data-model.md` `MonthlySummary.byCategory` (FR-009, FR-020)
- [X] T029 [US4] Wire `Breakdown` into `src/tracker/Tracker.tsx` fed by `summary.byCategory` (depends on T028)

**Checkpoint**: Breakdown updates with every add/delete.

---

## Phase 7: User Story 5 - Data survives reloads and stays local (Priority: P2)

**Goal**: Versioned `localStorage` persistence with safe fallback and notices.

**Independent Test**: Set budget, add expenses, reload → identical; `{"version":9}` in storage → no crash, empty state + notice.

- [X] T030 [US5] Implement `LoadResult`, `loadState(storage = localStorage)`, `saveState(state, storage)` in `src/budget/storage.ts` per contracts/storage.md (key `budget-tracker`, version 1, all-or-nothing validation using the constraints in `data-model.md` `Budget.budget`, `Expense.id`, `Expense.description`, `Expense.amount`, `Expense.date` (relaxed to valid `LocalDate`, any month, on load), `Expense.category`; stored amounts branded via `toGrosz`; `getItem`/`setItem` throwing → `unavailable`/`false`; unknown props ignored)
- [X] T031 [P] [US5] Write `src/budget/storage.test.ts` with an injected in-memory `Storage` stand-in: absent key → `empty`; round trip → `ok`; not JSON/not object/`version !== 1`/bad budget/non-array expenses/duplicate id/bad item fields → `corrupt`; previous-month expense accepted; throwing `getItem` → `unavailable`; throwing `setItem` → `false`; extra properties ignored (depends on T030)
- [X] T032 [US5] In `src/tracker/Tracker.tsx`: load once on mount via lazy reducer init from `loadState`; call `saveState` after each successful action (never on initial load); render the three Polish notices from `text.ts` in the `role="status"` region (corrupt, unavailable, save failed) (FR-013, FR-014; depends on T030, T025, T027)

**Checkpoint**: Reload preserves everything; corrupt data does not crash and is only overwritten after the first action.

---

## Phase 8: User Story 6 - Keep the design-system gallery (Priority: P2)

**Goal**: Gallery unchanged and reachable at `#gallery` in dev; tracker built only from shared tokens/components.

**Independent Test**: `npm run dev` → `/#gallery` renders all feature-001 sections plus Select and Proportion bar; production preview shows the tracker, not the gallery; changing `color.accent` changes both views.

- [X] T033 [US6] Verify FR-017/FR-018: `grep` `src/tracker/` for raw colours/spacing literals and local re-styling of Button/Input/Card/Badge/EmptyState/Select/ProportionBar; confirm `git diff` for `src/gallery/` and `src/components/` shows only additive changes (pre-existing gallery sections untouched); run `npm test` (existing `tokens.test.ts`, `contrast.test.ts`) and fix any violation
- [ ] T034 [US6] Execute quickstart.md scenarios 16–18 (gallery in dev, tracker-only in `npm run build && npx vite preview`, token change reflected in both) and note results in the task handoff

---

## Phase 9: Polish & Cross-Cutting Concerns

- [ ] T035 Execute quickstart.md scenarios 1–15 (manual or Playwright MCP against `npm run dev`), including keyboard-only flow (spec US1-6, US2-8, US3-4), 375px and 1280px no horizontal scroll, every figure updating in the same render as each budget change/add/delete with no refresh (SC-003), and the Network panel showing no user-data requests; fix defects found in the relevant `src/tracker/` or `src/components/` file
- [ ] T036 [P] Add focus-visible and `aria` checks by inspection: every tracker control reachable by Tab with visible focus, errors linked via `aria-describedby`, delete names include the expense (FR-019, FR-020)
- [X] T037 Final gates: `npm test` and `npm run build` both pass (strict TypeScript, no `any`/`@ts-ignore`; `as` casts only the `Grosz` brand inside `src/budget/money.ts`; Constitution II, VIII); confirm no new dependency in `package.json`

---

## Dependencies & Execution Order

### Phase dependencies

- **Phase 1** → **Phase 2** (blocks everything) → **Phases 3–8** (stories) → **Phase 9**
- Stories share `src/tracker/Tracker.tsx`, so their *wiring* tasks (T022, T025, T027, T029, T032) are sequential; their component files are parallel.
- Within Phase 2: T003/T005/T013/T014/T015 parallel → T007 → T009 → T010 → T017 → T018. Tests T004/T006/T008/T011/T012 follow their module.

### Story dependencies

- **US1** (P1): after Phase 2; MVP.
- **US2** (P1): after Phase 2; wiring after US1's wiring (T025 after T022). Components independent.
- **US3** (P1): needs US2's `ExpenseList` (T024) and wiring (T025).
- **US4** (P2): after Phase 2; `Breakdown.tsx` independent, wiring after T027.
- **US5** (P2): `storage.ts` + tests independent after T009; wiring (T032) after T027.
- **US6** (P2): verification, after all components exist.

### Parallel opportunities

- Phase 2: T003, T005, T013, T014, T015 together; then T004, T006, T008 together.
- Phases 3–4: T020, T021, T023, T024 together (different files).
- T028 and T030/T031 can be built while US2/US3 wiring proceeds.

## Parallel Example: after Phase 2

```text
Task: "T020 [US1] src/tracker/SummaryCard.tsx"
Task: "T021 [US1] src/tracker/BudgetForm.tsx"
Task: "T023 [US2] src/tracker/ExpenseForm.tsx"
Task: "T024 [US2] src/tracker/ExpenseList.tsx"
Task: "T028 [US4] src/tracker/Breakdown.tsx"
Task: "T030 [US5] src/budget/storage.ts"
```

## Implementation Strategy

### MVP first

1. Phase 1 + Phase 2 (logic, tests, shell).
2. Phase 3 (US1) → validate budget/remaining; then Phase 4 (US2) to complete the SC-001 scenario. Stop and validate.

### Incremental delivery

US3 (delete) → US4 (breakdown) → US5 (persistence) → US6 (gallery verification) → Polish. Each phase leaves `npm test` and `npm run build` green.

## Notes

- Money is integer grosz everywhere; text↔grosz conversion only in `parseAmount`/`formatMoney` (Constitution VII).
- Components receive display-ready values; no money math in `src/components/` or JSX.
- Commit after each task or logical group.

---

## Phase 10: Convergence

- [ ] T038 CRITICAL: Move the budget prefill conversion out of the UI — replace `toText` in `src/tracker/BudgetForm.tsx` (float `g / 100` + `toFixed`, untested) with a pure, integer-only `formatAmountInput(amount: Grosz): string` (e.g. 2550 → `"25,50"`, 100000000 → `"1000000,00"`, 5 → `"0,05"`) in `src/budget/money.ts`, covered in `src/budget/money.test.ts` (normal, smallest, max, round-trip through `parseAmount`) per Constitution VII, III, VIII (contradicts)
- [ ] T039 Make the list heading a real focus target after the last expense is deleted: `src/tracker/ExpenseList.tsx` calls `.focus()` on the Card's `<h2>`, which has no `tabIndex`, so focus is silently lost to `<body>`; give the heading `tabIndex={-1}` (e.g. an optional heading-focus prop/ref on `src/components/Card.tsx`, additive only) and confirm by keyboard that deleting the only expense leaves focus on "Wydatki w tym miesiącu" per US3/AC4, FR-019 (partial)
