# Implementation Plan: Design System & Component Gallery

**Branch**: `001-design-system-gallery` (no branch created; working on `master`) | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-design-system-gallery/spec.md`

## Summary

Build a small, dependency-free design system: one typed token module as the only place visual values
are defined, five reusable React components (Button, Input, Card, Badge, EmptyState) styled with plain
CSS that consumes only token-derived CSS variables, and a single-page component gallery that documents
each foundation and component with usage rules and default/disabled/error states. The gallery is
development-only (guarded by the dev flag so it is absent from the production build) and is reached via
a URL hash. Token contrast and "one token source" rules are enforced by Vitest tests that run in plain
Node, so no new dependencies are needed.

## Technical Context

**Language/Version**: TypeScript ~5.8 (strict), React 19, ES2022

**Primary Dependencies**: None added. Existing: react, react-dom, vite, vitest

**Storage**: N/A (no data persisted; gallery is stateless)

**Testing**: Vitest (Node environment; sources are loaded with `import.meta.glob`, no Node types needed; `vitest.config.ts` enables real CSS text for those scans). Unit tests for contrast and token-source rules; keyboard and
responsive behaviour verified through the manual quickstart (no DOM-test dependency added)

**Target Platform**: Modern evergreen browsers; 375px phone width up to desktop (1280px+)

**Project Type**: Single-page web application (frontend only)

**Performance Goals**: None beyond defaults; gallery is static content

**Constraints**: Offline, no external services or fonts, no new dependencies, WCAG 2.1 AA contrast
(disabled text at least 3:1), keyboard-operable, no horizontal scroll at 375px

**Scale/Scope**: 1 page, 5 components, 5 token groups, about 12 source files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How the plan satisfies it |
|-----------|--------|---------------------------|
| I. Simplicity First | PASS | No new dependencies; no router, CSS framework, or component library; plain CSS plus React |
| II. Strict TypeScript | PASS | `strict` stays on; token names and component props are typed; `npm run build` gates completion |
| III. Reusable UI Components | PASS | Five shared components in `src/components/`; gallery composes them and contains no one-off styling |
| IV. Single Source of Design Tokens | PASS | `src/design/tokens.ts` is the only file with literal values; test fails on colour, `font-family` and length literals elsewhere and on undefined variables |
| V. Keyboard Accessibility | PASS | Native `button`/`input` elements, `:focus-visible` ring from a token, associated labels and errors; keyboard path in quickstart |
| VI. Local-Only Data | PASS | No storage, network, backend, or external fonts |
| VII. Integer Grosz Amounts | PASS (n/a) | No monetary amounts in this feature |
| VIII. Tested Financial Calculations | PASS (n/a) | No financial calculations; contrast logic is tested anyway |

Post-design re-check (after Phase 1): unchanged, all PASS. No complexity violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-design-system-gallery/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   ├── components.md    # Component props and behaviour contract
│   └── tokens.md        # Token groups, naming and rules contract
└── tasks.md             # Phase 2 output (/speckit-tasks, NOT created here)
```

### Source Code (repository root)

```text
vitest.config.ts              # Sets test.css.include: Vitest blanks CSS files (even ?raw) otherwise,
                              # which would make tokens.test.ts's CSS rules pass vacuously
src/
├── main.tsx                  # Existing entry; adds dev-only gallery switch
├── vite-env.d.ts             # Vite client types (for the dev flag)
├── design/
│   ├── tokens.ts             # ONLY file containing literal design values
│   ├── applyTokens.ts        # Writes tokens to :root as CSS custom properties
│   ├── contrast.ts           # Pure WCAG contrast-ratio helper
│   ├── contrast.test.ts      # Contrast checks for token pairs
│   └── tokens.test.ts        # No colour literals outside tokens; every var() is defined
├── components/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Badge.tsx
│   ├── EmptyState.tsx
│   └── components.css        # Uses var(--...) only
└── gallery/
    ├── Gallery.tsx           # Page: composes the sections below
    ├── sections.tsx          # Colour, typography, spacing, component sections
    ├── UsageRule.tsx         # Displays a usage rule beside a section
    └── gallery.css           # Gallery layout only; var(--...) only
```

**Structure Decision**: Single project (frontend only). Tests live beside the code they cover, matching
the existing flat `src/` layout and avoiding a new top-level `tests/` tree.

## Complexity Tracking

No constitution violations; nothing to justify.
