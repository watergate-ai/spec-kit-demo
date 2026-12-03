# Feature Specification: Monthly Student Budget Tracker

**Feature Branch**: `002-budget-tracker` (spec directory name; the working branch is chosen independently)

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Build a Polish-language monthly student budget tracker using the existing design system and preserving its gallery. Users can set a positive monthly budget, add expenses with description, positive PLN amount, date and category (food, transport, education, other), delete expenses and see total spent, remaining budget and category breakdown for the current local calendar month. Persist data across reloads. Reject invalid amounts. Acceptance example: budget 100 PLN, expenses 25.50 and 10 PLN yield 35.50 spent and 64.50 remaining. Show empty states. No accounts, backend or external APIs."

## Clarifications

### Session 2026-12-03

- Q: Which dates should an expense be allowed to have? → A: Only dates in the current local month, from the 1st up to and including today; future dates and other months are rejected.
- Q: Can the student add expenses before setting a monthly budget? → A: Yes; the expense form always works, spent and breakdown are shown, and remaining is replaced by a prompt to set a budget.
- Q: How should deleting an expense behave? → A: Immediate, no confirmation and no undo; a mistake is corrected by re-adding the expense.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set a budget and see what is left (Priority: P1)

A student opens the app, enters a monthly budget in PLN, then records expenses. The summary
always shows the budget, the total spent this month and the remaining budget.

**Why this priority**: Budget → spent → remaining is the core value of the app; everything else
supports it.

**Independent Test**: Set the budget to 100 PLN, add expenses of 25.50 PLN and 10 PLN dated in
the current month; the summary shows 35.50 PLN spent and 64.50 PLN remaining.

**Acceptance Scenarios**:

1. **Given** no budget has been set, **When** the app opens, **Then** the student sees an empty
   state inviting them to set a monthly budget in place of the remaining figure; the expense form
   is still usable, and total spent and the breakdown are shown for any expenses added.
2. **Given** the student enters a budget of 100 PLN, **When** they confirm, **Then** the budget
   is shown as 100,00 zł.
3. **Given** a budget of 100 PLN and expenses of 25.50 and 10 PLN this month, **When** the
   summary is viewed, **Then** it shows 35,50 zł spent and 64,50 zł remaining.
4. **Given** a budget is set, **When** the student changes it to another positive amount,
   **Then** remaining is recalculated immediately and the new budget replaces the old one.
5. **Given** the student enters a budget that is empty, zero, negative or not a number,
   **When** they confirm, **Then** it is rejected with a message next to the field and the
   previous budget (if any) is unchanged.
6. **Given** only a keyboard, **When** the student Tabs to the budget field, types an amount and
   presses Enter, **Then** the budget is set; focus is visible throughout and any error is
   announced as the field's description.

---

### User Story 2 - Add an expense (Priority: P1)

The student adds an expense with a description, an amount in PLN, a date and a category (food,
transport, education or other). It appears in the list and is reflected in the summary.

**Why this priority**: Without expenses the budget figures are meaningless.

**Independent Test**: Fill the form with "Obiad", 12.50, today's date, category food and submit;
the expense appears in the list and spent increases by 12,50 zł.

**Acceptance Scenarios**:

1. **Given** the expense form, **When** the student submits a valid description, positive
   amount, date and category, **Then** the expense is added to the list, the form is cleared and
   the summary updates.
2. **Given** the amount field, **When** the student submits an empty value, zero, a negative
   value, text, or a value with more than two decimal places, **Then** the expense is not saved
   and an error message tied to the amount field explains why.
3. **Given** the amount field, **When** the student types `25,50` (comma) or `25.50` (dot),
   **Then** both are accepted as 25.50 PLN.
4. **Given** the description is empty or only whitespace, **When** submitted, **Then** the
   expense is not saved and an error message tied to the description field is shown.
5. **Given** the date is missing, not a valid calendar date, later than today, or before the 1st
   of the current month, **When** submitted, **Then** the expense is not saved and an error
   message tied to the date field is shown.
6. **Given** a new expense form, **When** it first appears, **Then** the date defaults to today
   (local) and a category is preselected, so a quick entry needs only description and amount.
7. **Given** expenses saved in an earlier month, **When** a new month begins, **Then** they are
   kept in storage but excluded from the new month's list, totals and breakdown.
8. **Given** only a keyboard, **When** the student Tabs through description, amount, date and
   category and presses Enter, **Then** the expense is added (or each invalid field shows its
   error and focus moves to the first invalid field), with visible focus throughout.

---

### User Story 3 - Delete an expense (Priority: P1)

The student removes a mistaken or outdated expense from the current month's list; totals update.

**Why this priority**: Mistakes are inevitable; without deletion the data cannot be trusted.

**Independent Test**: With expenses of 25.50 and 10 PLN, delete the 10 PLN one; spent becomes
25,50 zł and remaining 74,50 zł (budget 100 PLN).

**Acceptance Scenarios**:

1. **Given** an expense in the list, **When** the student activates its delete control,
   **Then** it disappears immediately (no confirmation, no undo) and the summary and breakdown
   update.
2. **Given** the last expense of the month is deleted, **Then** the empty state for the expense
   list is shown and spent returns to 0,00 zł.
3. **Given** many expenses, **When** one is deleted, **Then** only that expense is removed.
4. **Given** only a keyboard, **When** the student Tabs to an expense's delete control (whose
   accessible name identifies the expense) and presses Enter or Space, **Then** the expense is
   deleted and focus moves to a neighbouring delete control or, if none is left, the list heading.

---

### User Story 4 - See where the money goes (Priority: P2)

The student sees this month's spending split by category, with each category's total and its
share of the month's spending shown as a simple proportional bar.

**Why this priority**: Valuable insight, but the tracker is useful without it.

**Independent Test**: Add 30 PLN food and 10 PLN transport; the breakdown shows food 30,00 zł
(75%) and transport 10,00 zł (25%), education and other at 0,00 zł.

**Acceptance Scenarios**:

1. **Given** expenses in several categories this month, **When** the breakdown is viewed,
   **Then** each of the four categories shows its Polish name, its total in zł, and a bar
   proportional to its share of total spent.
2. **Given** no expenses this month, **When** the breakdown area is viewed, **Then** an empty
   state is shown instead of empty bars.
3. **Given** the breakdown, **When** read without colour (screen reader or greyscale), **Then**
   each category is identified by its name and numeric amount, not by bar colour alone.

---

### User Story 5 - Data survives reloads and stays local (Priority: P2)

The student closes or reloads the page and finds the budget and all expenses intact. Nothing
leaves their device.

**Why this priority**: A tracker that forgets is unusable, but this builds on stories 1–3.

**Independent Test**: Set a budget, add expenses, reload; budget, list and totals are identical.

**Acceptance Scenarios**:

1. **Given** a saved budget and expenses, **When** the page is reloaded, **Then** the same
   budget, expenses and totals are shown.
2. **Given** stored data that is corrupt, unreadable or from an unknown format version, **When**
   the app opens, **Then** it does not crash; it starts from the empty state and tells the
   student that saved data could not be read.
3. **Given** the app is used, **When** network activity is observed, **Then** no requests carry
   user data and no account or sign-in is ever required.

---

### User Story 6 - Keep the design-system gallery (Priority: P2)

The existing design-system gallery from the earlier feature remains available and unchanged in
behaviour; the budget tracker is built from the shared design tokens and components.

**Why this priority**: Preserving the previous feature is an explicit requirement, but it is a
constraint on how the tracker is built rather than new user-facing value.

**Independent Test**: Open the gallery exactly as before the feature; all its sections still
render and its automated checks still pass. Inspect the tracker: its colours, spacing and
typography come from the shared tokens, and its buttons, inputs, cards, badges and empty states
are the shared components.

**Acceptance Scenarios**:

1. **Given** the gallery was reachable before this feature, **When** this feature is complete,
   **Then** it is reachable the same way, every pre-existing section is unchanged, and the tracker
   is the default experience for students. Sections documenting shared components added by this
   feature may be appended (additive only).
2. **Given** any design token is changed in its single source, **When** the app is viewed,
   **Then** both the gallery and the tracker reflect the change.

---

### Edge Cases

- Amount with leading/trailing spaces, thousands separators or a currency suffix ("25 zł"):
  trimmed spaces accepted; any other non-numeric characters rejected with a clear message.
- Amount with more than two decimal places (e.g. 10.999): rejected, never silently rounded.
- Extremely large amount (above 1 000 000 PLN) or budget: rejected as out of range.
- Very long description: limited to 100 characters; longer input is rejected with a message.
- Expense dated on the 1st of the month or today: accepted; yesterday when today is the 1st, or
  tomorrow: rejected. Dates are local calendar dates; no timezone shifting.
- Expenses added before any budget is set: counted in spent and breakdown; remaining appears as
  soon as a budget is set.
- Month rollover while the app is open or between visits: the view is for the month containing
  today's local date, so a new month starts with zero spent and the full budget; old expenses
  are kept but not shown in current-month totals.
- Expenses exceeding the budget: remaining is shown as a negative figure (e.g. -5,00 zł) with a
  non-colour-only indication; it is not blocked. (A dedicated overspending warning is out of
  scope.)
- Decimal arithmetic: 0.1 + 0.2 PLN must total exactly 0,30 zł; totals never show float artefacts.
- Persisted storage unavailable or full: the student is told that data could not be saved;
  in-session data keeps working.
- Several expenses with identical content: each is independent; deleting one removes only it.
- Share rounding: each category percentage is its share rounded independently to the nearest
  whole number, so the four shown percentages may total 98–102%; bar widths use exact
  proportions, not the rounded percentages.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: All user-visible text (labels, buttons, messages, empty states, category names,
  month names, dates) MUST be in Polish, and the page language MUST be declared as Polish.
- **FR-002**: Users MUST be able to set and later change a monthly budget; it MUST be a positive
  PLN amount with at most two decimal places, otherwise it is rejected with a message tied to
  the field and the previous value is kept.
- **FR-003**: Users MUST be able to add an expense consisting of a description (1–100
  characters after trimming), a positive PLN amount, a calendar date within the current local
  month and not later than today, and one category from exactly: food (jedzenie), transport
  (transport), education (edukacja), other (inne). Expenses MAY be added before a budget is set.
- **FR-004**: The system MUST reject expense amounts that are empty, zero, negative,
  non-numeric, have more than two decimal places or exceed 1 000 000 PLN, showing a Polish error
  message associated with the amount field, and MUST NOT save the expense.
- **FR-005**: The system MUST accept both comma and dot as the decimal separator.
- **FR-006**: The system MUST represent and compute every monetary amount without floating-point
  error, so the example of 25.50 + 10 PLN yields exactly 35.50 PLN spent.
- **FR-007**: Users MUST be able to delete any listed expense individually; deletion takes effect
  immediately, without confirmation or undo, and updates all figures.
- **FR-008**: The system MUST display, for the current local calendar month: the budget, total
  spent, remaining budget (budget minus spent, negative when overspent) and a list of that
  month's expenses (newest date first). While no budget is set, the remaining figure is replaced
  by the no-budget empty state; spent, list and breakdown are still shown.
- **FR-009**: The system MUST display a category breakdown for the current local calendar month
  with, for each of the four categories, its total and its share of total spent as a
  proportional bar with a numeric label.
- **FR-010**: "Current month" MUST be determined from the device's local date; expense dates are
  calendar dates without time of day and MUST NOT shift with timezones.
- **FR-011**: Expenses from earlier months (after a month rollover) MUST be retained but excluded
  from the current month's list, totals and breakdown.
- **FR-012**: Money MUST be displayed in Polish format with two decimals and the zł symbol
  (e.g. 35,50 zł), dates in a Polish-readable day-month-year form.
- **FR-013**: The system MUST persist the budget and all expenses on the device so they survive
  page reloads, and MUST NOT lose existing data when a new expense is added or deleted.
- **FR-014**: The system MUST tolerate missing, corrupt or unrecognised stored data without
  crashing, falling back to an empty state with a Polish notice for corrupt/unrecognised data.
- **FR-015**: The system MUST show helpful Polish empty states for: no budget set, no expenses
  this month, and an empty category breakdown, each with guidance on the next step.
- **FR-016**: The system MUST NOT use accounts, sign-in, any backend, or any external API or
  network request carrying user data.
- **FR-017**: The tracker MUST be built from the existing design system: all colours, spacing
  and typography come from the shared design tokens, and buttons, inputs, cards, badges and empty
  states are the shared components. No parallel visual styles are introduced.
- **FR-018**: The existing design-system gallery MUST remain available, with its pre-existing
  sections and behaviour unchanged and the same access rules as before; new sections documenting
  shared components added by this feature MAY be appended. The tracker MUST be what students see
  by default.
- **FR-019**: The whole tracker MUST be operable by keyboard alone with visible focus, labelled
  fields, and errors programmatically associated with their fields; delete controls MUST have
  accessible names identifying the expense.
- **FR-020**: Status and meaning (overspent, category identity, errors) MUST NOT rely on colour
  alone.
- **FR-021**: The tracker MUST be fully usable at 375px width and at desktop widths without
  clipped content or horizontal page scrolling.
- **FR-022**: Financial calculations and input validation MUST be covered by automated tests,
  including the 100 / 25.50 / 10 acceptance example, zero, negative, over-precision and
  month-boundary cases.

### Key Entities

- **Budget**: the single monthly spending limit in PLN, applied to the current month; one value
  per user, replaceable.
- **Expense**: one recorded spend with a description, positive PLN amount, calendar date and
  category; independently deletable.
- **Category**: one of food, transport, education, other; fixed set, not user-editable.
- **Monthly summary**: derived view for the current local month — budget, total spent, remaining,
  per-category totals and shares. Derived, never stored.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With a budget of 100 PLN and expenses of 25.50 and 10 PLN this month, the app shows
  exactly 35,50 zł spent and 64,50 zł remaining.
- **SC-002**: A student can set a budget and add their first expense in under 1 minute without
  instructions.
- **SC-003**: After adding an expense, all figures reflect it within 1 second, with no manual
  refresh.
- **SC-004**: 100% of invalid amounts in the test set (empty, 0, negative, text, over-precision,
  over-range) are rejected with a visible message and nothing is saved.
- **SC-005**: After reloading, 100% of previously saved budget and expenses are shown unchanged.
- **SC-006**: Any sequence of 1 000 random valid expense additions and deletions produces a spent
  total identical to the exact sum of the remaining expenses.
- **SC-007**: All primary tasks (set budget, add, delete, read summary and breakdown) can be
  completed with keyboard only, and at 375px width with no horizontal scrolling.
- **SC-008**: The gallery sections that existed before this feature all still render and its
  existing automated checks still pass.
- **SC-009**: No network request is made with user data during any workflow.

## Assumptions

- **Dependency**: This feature builds on the earlier design-system-gallery feature (design tokens,
  Button/Input/Card/Badge/EmptyState components, gallery). That work has been integrated into the
  working branch (commit c1eb3fc) and is verified as the baseline before implementation. This spec adds no design values or components of its own beyond composing
  the existing ones; if a needed component pattern is missing, it is added to the shared design
  system rather than styled locally.
- The earlier feature decided the gallery is development-only and excluded from what students use;
  "preserving the gallery" means keeping it intact and reachable under those same rules. How the
  tracker and the gallery are switched between is a planning decision.
- Single user, single device, single browser profile; no sharing or sync across devices.
- One budget applies to whichever month is current; budgets are not tracked per past month, and
  history browsing of past months is out of scope.
- Editing an existing expense is out of scope (delete and re-add); so are recurring expenses,
  custom categories, income tracking, export/import, charts beyond simple bars, and other
  currencies (PLN only).
- No confirmation dialog or undo for deletion; delete is immediate (confirmed in clarification).
- The expense date must fall in the current local month, from the 1st up to today; other dates
  are rejected (confirmed in clarification).
- Amount limits (above 0, up to 1 000 000 PLN) and description limit (100 chars) are reasonable
  defaults for a student budget.
- Overspending is allowed and shown as a negative remaining figure; a dedicated overspending
  warning is a separate future feature.
- Category order in the breakdown is fixed: food, transport, education, other.
- When storage is unavailable, the app keeps working for the session and informs the student.
- The expense date is picked with the browser's native date control; its picker chrome follows
  the browser's own locale, which the app cannot control. All dates the app itself renders are
  Polish (FR-012).
- The constitution (integer grosz amounts, local-only data, strict TypeScript, tested financial
  logic, keyboard accessibility) applies; those are planning constraints and are not restated as
  implementation detail here.
