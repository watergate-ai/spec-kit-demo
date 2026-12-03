<!--
Sync Impact Report
- Version change: (unfilled template) → 1.0.0
- Modified principles: none renamed (all principles newly defined from template placeholders)
- Added principles: I. Simplicity First; II. Strict TypeScript; III. Reusable UI Components;
  IV. Single Source of Design Tokens; V. Keyboard Accessibility; VI. Local-Only Data;
  VII. Integer Grosz Amounts; VIII. Tested Financial Calculations
- Added sections: Technology & Scope Constraints; Development Workflow & Quality Gates
- Removed sections: none
- Deferred TODOs: none
- Templates reviewed (read-only, not modified here): plan/spec/tasks templates read this
  constitution at runtime.
-->
# Student Budget Tracker Constitution

## Core Principles

### I. Simplicity First
The app MUST stay small. Every feature MUST use the least code and the fewest moving parts that
satisfy its acceptance criteria. Speculative abstractions, configurability nobody asked for, and
"future-proofing" MUST NOT be added. A new runtime or dev dependency MUST be justified in the plan
(what it does, why the platform/React/TypeScript cannot do it cheaply); the default answer is no.

Rationale: a student budgeting app has a narrow job. Complexity is the main way it can fail.

### II. Strict TypeScript
All source MUST be TypeScript with `strict` enabled in `tsconfig.json`; the setting MUST NOT be
loosened. `any`, `@ts-ignore` and `@ts-expect-error` MUST NOT be used without an inline comment
explaining why. `npm run build` (which runs `tsc --noEmit`) MUST pass before work is considered done.

Rationale: money logic is where silent type coercion causes real errors.

### III. Reusable UI Components
UI MUST be composed from small, typed, reusable components. A visual or behavioural pattern used in
two or more places MUST be extracted into a shared component instead of being duplicated. Components
MUST take data and callbacks via props and MUST NOT embed financial calculations (see Principle VIII).

### IV. Single Source of Design Tokens
Colors, spacing, typography, radii and other design values MUST be defined once, in a single
design-token source, and referenced everywhere else. Hard-coded color, spacing or font literals in
components or stylesheets MUST NOT be introduced. Changing a token MUST be a one-place edit.

### V. Keyboard Accessibility
Every feature MUST be fully operable with the keyboard alone. Interactive elements MUST be native
or correctly role-annotated controls, MUST have a visible focus indicator, a logical tab order, and
an accessible name. Form errors MUST be programmatically associated with their fields. Acceptance
criteria for any interactive feature MUST include the keyboard path.

### VI. Local-Only Data
All user data MUST stay on the user's device (browser storage). The app MUST NOT have a backend,
authentication, accounts, analytics, telemetry, or call any external service or network API at
runtime. Stored data MUST be versioned or validated on read so corrupt or outdated data cannot
crash the app.

Rationale: privacy by construction, zero hosting, zero accounts.

### VII. Integer Grosz Amounts (NON-NEGOTIABLE)
Every monetary amount MUST be stored, passed and computed as an integer number of grosz (1 PLN =
100 grosz). Floating-point money MUST NOT be used in state, storage or calculations. Conversion
to and from decimal PLN text MUST happen only at the input-parsing and display-formatting
boundaries, and MUST reject or round input explicitly rather than silently. Amount types SHOULD be
distinguishable in code (e.g. a named type alias) so a plain number is not mistaken for grosz.

### VIII. Tested Financial Calculations
Every function that computes, aggregates, parses or formats money (totals, balances, budgets
remaining, conversions) MUST have unit tests (Vitest) covering normal cases, zero, negative values
and rounding/boundary behaviour. Such logic MUST live in pure functions separate from UI so it is
testable without rendering. A change to financial logic MUST NOT be merged with failing or missing
tests. `npm test` MUST pass.

## Technology & Scope Constraints

- Stack: React, TypeScript, Vite, Vitest (as in `package.json`). Adding to this stack requires
  the justification described in Principle I.
- Out of scope, permanently unless this constitution is amended: backend services, authentication,
  user accounts, sync, bank integrations, and any third-party hosted service.
- Currency is PLN with grosz as the smallest unit; other currencies are out of scope.

## Development Workflow & Quality Gates

- Every feature spec MUST contain explicit, testable acceptance criteria. A feature without
  acceptance criteria MUST NOT proceed to planning or implementation.
- Plans MUST include a Constitution Check against Principles I–VIII; any violation MUST be listed
  with its justification in the plan's complexity tracking.
- Tasks MUST include tests for any financial calculation (Principle VIII) and a keyboard check for
  any interactive UI (Principle V).
- Before a feature is done: `npm run build` and `npm test` pass, and each acceptance criterion is
  verified.

## Governance

This constitution supersedes other project practices. Amendments MUST be made by editing this file
with a stated rationale, a version bump, and an updated Last Amended date; any amendment that
removes or redefines a principle MUST also note what existing specs or code need migration.

Versioning follows semantic versioning: MAJOR for backward-incompatible removal or redefinition of
a principle; MINOR for a new principle/section or materially expanded guidance; PATCH for
clarifications and wording fixes.

Compliance is reviewed at planning time (Constitution Check) and at review time for every change.
Complexity beyond what these principles allow MUST be justified in writing.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
