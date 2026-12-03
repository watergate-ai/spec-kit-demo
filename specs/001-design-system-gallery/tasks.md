---

description: "Task list for Design System & Component Gallery"
---

# Tasks: Design System & Component Gallery

**Input**: Design documents from `/specs/001-design-system-gallery/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/components.md, contracts/tokens.md, quickstart.md

**Tests**: Only the tests named in plan.md are included (contrast and token-source rules, Vitest in Node). Keyboard and responsive behaviour are verified manually via quickstart.md; no DOM-test dependency is added (research.md D8).

**Organization**: Grouped by user story. US1 to US3 are P1, US4 and US5 are P2.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: US1 to US5, mapping to spec.md user stories
- Paths are relative to the repository root. Constraints are cited from `data-model.md` as `Entity.field`; do not restate them.

## Conventions used by several tasks

- CSS class names: components use the `ds-` prefix (`ds-button`, `ds-button--primary`, `ds-input`, `ds-card`, `ds-badge`, `ds-badge--positive`, `ds-empty`); gallery layout classes use the `gallery-` prefix.
- All CSS uses only `var(--group-name)` from `contracts/tokens.md`; no colour literals outside `src/design/tokens.ts`.

---

## Phase 1: Setup

**Purpose**: Minimal project preparation

- [X] T001 Create `src/vite-env.d.ts` containing `/// <reference types="vite/client" />` so `import.meta.env.DEV` type-checks under strict mode
- [X] T002 Run `npm install` and `npm run build`; confirm the baseline type-checks and builds before any change (note: `npm test` fails with "no test files" until the first test exists). Record whether `node_modules/@types/node` exists; either way, tests MUST NOT use Node-only imports (use `import.meta.glob`, see T032) so no `@types/node` dependency is needed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The single token source and the plumbing every story needs

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Create `src/design/tokens.ts`: a typed `as const` object with groups color, font, space, radius, size and the token names listed in `contracts/tokens.md`, using the palette values and verified pairs from `research.md` D5. Groups, names and values follow `data-model.md` → `Design value.group`, `Design value.name`, `Design value.value`; include a `role` string per colour per `data-model.md` → `Design value.role`. The font family is a system font stack with no external or web fonts (FR-015). Also export `textStyles`, the named text styles defined in `contracts/tokens.md` (each referencing font size and weight tokens). Export a helper `cssVar(group, name)` returning `--{group}-{name}`
- [X] T004 [P] Create `src/design/contrast.ts`: pure function `contrastRatio(foregroundHex, backgroundHex): number` using the WCAG 2.1 relative-luminance formula, no dependencies
- [X] T005 Create `src/design/applyTokens.ts`: `applyTokens()` writes every token from `tokens.ts` to `document.documentElement.style` as CSS custom properties named by `cssVar` (depends on T003)
- [X] T006 Create `src/components/components.css` with only global base rules using `var()`: border-box sizing, `body` background/text colour/font family/size/line-height from tokens, heading defaults, removal of default body margin, and one class per entry of `textStyles` (`ds-text-title`, `ds-text-heading`, `ds-text-body`, `ds-text-small`, `ds-text-label`) built from font tokens
- [X] T007 Update `src/main.tsx`: import `./components/components.css` and call `applyTokens()` before rendering the existing placeholder app (depends on T005, T006)

**Checkpoint**: Tokens exist and are applied; user stories can begin

---

## Phase 3: User Story 1 - Browse the visual foundations (Priority: P1) 🎯 MVP

**Goal**: Gallery page shows labelled colour, typography and spacing foundations drawn from the token source

**Independent Test**: Open `/#gallery` in dev; colour, typography and spacing sections render labelled samples (spec US1 scenarios 1 to 3)

### Tests for User Story 1

- [X] T008 [P] [US1] Create `src/design/contrast.test.ts` (Vitest): declare contrast pairs from `tokens.ts` (text/surface, text/bg, text-muted/surface, text-muted/bg, accent-on/accent, accent-on/accent-hover, accent/surface, error-on/error, error/surface, error/error-bg, positive/positive-bg, warning/warning-bg, neutral/neutral-bg, border-strong/surface, border-strong/bg, focus/surface, focus/bg, disabled-text/disabled-bg); the secondary button reuses accent/surface for its label and border-strong/surface for its border; badges have no border, so their text/background pairs cover them and assert each ratio against its minimum per `data-model.md` → `Contrast pair.minimum`, `Contrast pair.foreground`, `Contrast pair.background`; expected values are in `research.md` D5 (depends on T003, T004)

### Implementation for User Story 1

- [X] T009 [US1] Create `src/gallery/sections.tsx` exporting `ColourSection`, `TypographySection`, `SpacingSection`: each renders a heading and samples by iterating `tokens.ts` (colour swatch with name and role; each entry of `textStyles` with a sample line and name; each space step as a block of that size with its name). Section ids and headings follow `data-model.md` → `Gallery section.id`, `Gallery section.heading`, `Gallery section.samples`. Use `gallery-` classes only
- [X] T010 [US1] Create `src/gallery/Gallery.tsx`: page with the exact title "Component gallery" (quickstart step 7 searches for it), an in-page anchor navigation linking to each section id, and the three foundation sections from T009 (depends on T009)
- [X] T011 [US1] Create `src/gallery/gallery.css`: layout for page, headings, swatch grid, type samples and spacing blocks using `var()` only; import it from `Gallery.tsx` (depends on T010)
- [X] T012 [US1] Update `src/main.tsx`: when `import.meta.env.DEV && location.hash === '#gallery'`, dynamically `import('./gallery/Gallery')` and render it; otherwise render the existing placeholder app, per `research.md` D4 (depends on T007, T010)
- [X] T013 [US1] Run `npm test` and `npm run build`, then check quickstart.md step 2 for the three foundation sections

**Checkpoint**: US1 independently functional (MVP)

---

## Phase 4: User Story 2 - Inspect core components in every state (Priority: P1)

**Goal**: Buttons, inputs, cards, badges and empty states are reusable components shown in every applicable state with a usage rule

**Independent Test**: Scroll through each component section; every state in `data-model.md` is visible with a usage rule (spec US2 scenarios 1 to 4)

### Implementation for User Story 2

- [X] T014 [P] [US2] Create `src/components/Button.tsx` per `contracts/components.md` (Button): variants per `data-model.md` → `Component.variants`; default `type="button"`; native `disabled`
- [X] T015 [P] [US2] Create `src/components/Input.tsx` per `contracts/components.md` (Input): label bound via `useId`, hint and error linked with `aria-describedby`, `aria-invalid` when `error` is set, error message prefixed with an error symbol; states per `data-model.md` → `Component.states`
- [X] T016 [P] [US2] Create `src/components/Card.tsx` per `contracts/components.md` (Card): optional heading at `headingLevel` (default 3)
- [X] T017 [P] [US2] Create `src/components/Badge.tsx` per `contracts/components.md` (Badge): tones per `data-model.md` → `Component.variants`; each tone renders a leading symbol plus the text label so meaning is not colour-only (FR-009)
- [X] T018 [P] [US2] Create `src/components/EmptyState.tsx` per `contracts/components.md` (EmptyState): title, optional description, optional action
- [X] T019 [P] [US2] Create `src/gallery/UsageRule.tsx`: renders a "Use when" / "Avoid when" pair for a section, props `{ use: string; avoid: string }`
- [X] T020 [US2] Extend `src/components/components.css` with styles for all `ds-` classes: button variants and disabled (disabled-bg, disabled-text, disabled-border tokens), input default/disabled/error, card, badge tones, empty state; `var()` only (depends on T014 to T018)
- [X] T021 [US2] Extend `src/gallery/sections.tsx` with `ButtonsSection`, `InputsSection`, `CardsSection`, `BadgesSection`, `EmptyStatesSection`: render one section per component per `data-model.md` → `Component.name`, with every variant and state per `data-model.md` → `Component.variants`, `Component.states`; each section includes a `UsageRule` using the text table at the end of `contracts/components.md`, per `data-model.md` → `Gallery section.usageRule` (depends on T014 to T019)
- [X] T022 [US2] Update `src/gallery/Gallery.tsx`: render the five component sections after the foundations and add their entries to the anchor navigation (depends on T021)
- [X] T023 [US2] Extend `src/gallery/gallery.css` with layout for component sample rows, state labels and usage-rule blocks, `var()` only (depends on T022)
- [X] T024 [US2] Run `npm run build`, then check quickstart.md step 3 (states, disabled button inert, symbols on badges and input error)

**Checkpoint**: US1 and US2 both work

---

## Phase 5: User Story 3 - Use the gallery with a keyboard (Priority: P1)

**Goal**: Every enabled control is reachable and operable by keyboard with a clearly visible focus indicator

**Independent Test**: Quickstart step 4 using only Tab, Shift+Tab, Enter and Space (spec US3 scenarios 1 to 3)

### Implementation for User Story 3

- [X] T025 [US3] Extend `src/components/components.css` with `:focus-visible` rules for `ds-button`, `ds-input` and the gallery navigation links, using `--color-focus`, `--size-focus-ring-width` and `--size-focus-ring-offset`; never remove an outline without a replacement
- [X] T026 [US3] Update `src/gallery/Gallery.tsx` and `src/gallery/sections.tsx`: use landmarks (`header`, `nav` with an accessible name, `main`), give each section a heading referenced by `aria-labelledby`, and keep DOM order equal to visual order so tab order is logical
- [X] T027 [US3] Check quickstart.md step 4: focus order, disabled controls skipped, visible focus ring everywhere, Enter and Space activate an enabled button; fix any failure found

**Checkpoint**: US1 to US3 work

---

## Phase 6: User Story 4 - Use the gallery on a phone and on desktop (Priority: P2)

**Goal**: No clipped content, overlap or horizontal scroll at 375px; sensible multi-column layout on desktop

**Independent Test**: Quickstart step 5 (spec US4 scenarios 1 and 2)

### Implementation for User Story 4

- [X] T028 [P] [US4] Update `src/gallery/gallery.css`: grids use `repeat(auto-fit, minmax(min(100%, var(--size-card-min)), 1fr))`, page width capped by `--size-content-max`, padding from space tokens, no fixed widths that exceed 375px, no `@media` pixel literals (`research.md` D3)
- [X] T029 [P] [US4] Update `src/components/components.css`: long text wraps (`overflow-wrap: anywhere` or equivalent) in buttons, badges, card headings, input hint/error and empty-state text without breaking layout
- [X] T030 [US4] Extend `src/gallery/sections.tsx` with edge-case samples from spec.md: long card heading, long badge label, long button label, long input error message, empty state with and without an action (depends on T028, T029)
- [X] T031 [US4] Check quickstart.md step 5 at 375px, about 768px and 1280px and at 200% text zoom; fix any clipping, overlap or horizontal scroll found

**Checkpoint**: US1 to US4 work

---

## Phase 7: User Story 5 - Reuse components and change the look in one place (Priority: P2)

**Goal**: One edit in `tokens.ts` restyles everything, and later features can import components without copying them

**Independent Test**: Quickstart step 6 (spec US5 scenarios 1 and 2)

### Tests for User Story 5

- [X] T032 [P] [US5] Create `src/design/tokens.test.ts` (Vitest). Load sources with `import.meta.glob('/src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true })`, not Node `fs`, so no Node types are needed. Assert: (a) no colour literal (`#hex`, `rgb(`, `hsl(`) in any loaded file except `src/design/tokens.ts` and test files; (b) in `.css` files, no `font-family` declaration other than `var(...)`, and no length literal (`px`, `rem`, `em`) other than `0` and `1px`; (c) every `var(--x)` name in `.css` files is defined by the token source via `cssVar`; per `contracts/tokens.md` rules 2, 3 and 4

### Implementation for User Story 5

- [X] T033 [US5] Run `npm test`; fix any colour, length or font-family literal, or undefined variable, found in `src/components/components.css`, `src/gallery/gallery.css`, `src/gallery/sections.tsx` or the components; confirm the gallery imports components only from `src/components/` and defines no component styling of its own (depends on T032)
- [X] T034 [US5] Check quickstart.md step 6: change the accent colour in `src/design/tokens.ts`, confirm all accent usages change, then revert

**Checkpoint**: All user stories work

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T035 Check quickstart.md step 7: run `npm run build`, confirm `dist/` has no gallery chunk and no gallery-only heading string, and that `npx vite preview` with `#gallery` shows the placeholder app (FR-016)
- [X] T036 [P] Confirm `package.json` has no added dependencies (`git diff package.json`), per plan.md and constitution Principle I
- [X] T037 Run `npm test` and `npm run build` one final time, then walk quickstart.md steps 1 to 7 end to end, including the SC-001 timing check in step 2

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none
- **Foundational (Phase 2)**: after Setup; blocks all stories
- **US1 (Phase 3)**, **US2 (Phase 4)**, **US3 (Phase 5)**: after Foundational. They share `components.css`, `gallery.css`, `sections.tsx` and `Gallery.tsx`, so run them in priority order rather than in parallel
- **US4 (Phase 6)**: after US2 (needs component sections and styles to adapt)
- **US5 (Phase 7)**: after US2 (needs all CSS and components in place to scan)
- **Polish (Phase 8)**: after all stories

### Within Stories

- Components (T014 to T018) before their styles (T020) and sections (T021)
- `sections.tsx` before `Gallery.tsx` changes that render new sections
- Verification tasks (T013, T024, T027, T031, T034) close each story

### Parallel Opportunities

- Foundational: T004 runs alongside T003
- US1: T008 runs alongside T009 once T003 and T004 are done
- US2: T014 to T019 are six different files and can all run together
- US4: T028 and T029 touch different files
- US5: T032 can start any time after T003; T036 can run alongside T035

### Parallel Example: User Story 2

```text
Task: "Create src/components/Button.tsx per contracts/components.md (Button)"
Task: "Create src/components/Input.tsx per contracts/components.md (Input)"
Task: "Create src/components/Card.tsx per contracts/components.md (Card)"
Task: "Create src/components/Badge.tsx per contracts/components.md (Badge)"
Task: "Create src/components/EmptyState.tsx per contracts/components.md (EmptyState)"
Task: "Create src/gallery/UsageRule.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1 Setup, then Phase 2 Foundational
2. Phase 3 US1
3. **Stop and validate**: open `/#gallery`, run `npm test` (contrast checks)

### Incremental Delivery

1. Setup + Foundational: tokens applied
2. US1: foundations gallery (MVP)
3. US2: components in all states with usage rules
4. US3: keyboard focus and landmarks
5. US4: responsive and edge-case content
6. US5: token-source enforcement tests
7. Polish: production exclusion, dependency check, full quickstart

---

## Notes

- Commit after each task or logical group
- Stop at any checkpoint to validate
- Avoid: colour literals outside `tokens.ts`, new dependencies, same-file tasks run in parallel

## Implementation notes (deviations from the plan)

- `vitest.config.ts` was added (not in plan.md): Vitest blanks CSS files even when imported with `?raw`, which made every CSS rule in T032 pass vacuously. The config sets `test.css.include` so the real CSS text is scanned. `tokens.test.ts` also asserts no scanned file is blank. The rules were mutation-checked: injecting a colour, `font-family`, `12px` and an undefined `var()` made four tests fail.
- T025: the `.gallery-nav a:focus-visible` rule lives in `gallery.css`, not `components.css`, so no gallery selector ships in the production stylesheet (FR-016).
- Gallery section DOM ids are prefixed `gallery-` (for example `#gallery-buttons`) so in-page anchors keep the URL hash starting with `#gallery`, which `main.tsx` matches to show the gallery after a reload.
- `.gitignore` and `package-lock.json` were created (neither existed). `.playwright-mcp/` is ignored.

## Phase 9: Convergence

- [X] T038 CRITICAL: Replace the two duplicated `:focus-visible` outline rules (`src/components/components.css` lines for `.ds-button`/`.ds-field__control`, and `.gallery-nav a:focus-visible` in `src/gallery/gallery.css`) with one shared rule in `src/components/components.css` (for example `:where(a[href], button, input):focus-visible`) that uses the focus tokens and contains no gallery selector; delete the rule from `gallery.css`, then recheck keyboard focus per quickstart.md step 4 and that `dist/` still has no `gallery-` strings per step 7 per Constitution III (contradicts)
- [X] T039 [P] Add the `accent`/`bg` pair (minimum 4.5, measured 5.13) to `src/design/contrast.test.ts`, since the secondary-button hover and gallery nav-link hover render accent text on the page background per FR-010 and SC-004 (partial)
- [X] T040 [P] Remove or explain the unexplained type casts `name as never` and `as Record<string, string>` in `src/design/applyTokens.ts` and `src/design/tokens.test.ts`, either by typing `cssVar` to accept the enumerated names without a cast or by adding an inline comment stating why each cast is safe per Constitution II (partial)
- [X] T041 [P] Extract the duplicated button-label expression (`variant === 'destructive' ? 'Delete' : ...`, used twice in `ButtonsSection`) into one lookup in `src/gallery/sections.tsx` per Constitution III (partial)
- [X] T042 [P] Record `vitest.config.ts` in the Source Code tree and Technical Context of `specs/001-design-system-gallery/plan.md` with its one-line justification (Vitest blanks CSS files unless `test.css.include` is set), so the plan matches the code per plan: Project Structure (unrequested)

## Phase 10: Convergence

- [X] T043 CRITICAL: Replace the two identical disabled-state blocks (`.ds-button:disabled` and `.ds-field__control:disabled` in `src/components/components.css`, each setting `--color-disabled-bg`, `--color-disabled-border`, `--color-disabled-text` and `cursor: not-allowed`) with one shared rule (for example `:where(button, input):disabled`) so the disabled look is defined once; then confirm in the gallery that disabled buttons and inputs are unchanged visually, are still not focusable, and that `npm test` and `npm run build` pass per Constitution III (contradicts)

## Phase 11: Convergence

- [X] T044 CRITICAL: Make `Input` and `Badge` use the shared text styles instead of re-declaring them: apply `ds-text-label` to the field label (`src/components/Input.tsx`) and to the badge (`src/components/Badge.tsx`), and `ds-text-small` to the hint and error message, then delete the duplicated `font-size`/`font-weight` declarations from `.ds-field__label`, `.ds-field__hint`, `.ds-field__error` and `.ds-badge` in `src/components/components.css` so each text style is defined once, as `contracts/tokens.md` (Text styles: label = "Field labels, badges", small = "Hints, captions") specifies; confirm the gallery renders labels, hints, errors and badges unchanged, and that `npm test` and `npm run build` pass per Constitution III (contradicts)

## Phase 12: Convergence

- [X] T045 CRITICAL: Extract the repeated surface-container look (`background: var(--color-surface)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-md)`), which is declared identically in `.ds-card` (`src/components/components.css`), `.gallery-swatch` and `.gallery-rule` (`src/gallery/gallery.css`), into one shared `.ds-surface` rule in `src/components/components.css`; apply the class in `src/components/Card.tsx`, `src/gallery/UsageRule.tsx` and the swatch markup in `src/gallery/sections.tsx`, and delete the three duplicated declarations from each of the three rules; let `.ds-empty` (`src/components/EmptyState.tsx`) use `ds-surface` too and override only its dashed `border-style` and `--color-border-strong` colour; confirm the gallery renders unchanged (compare computed background, border and radius before and after), `npm test` and `npm run build` pass, and `dist/` still has no `gallery-` strings per Constitution III and plan: Constitution Check III, "gallery composes them and contains no one-off styling" (contradicts)

## Phase 13: Convergence

- [X] T046 CRITICAL: Remove the gallery-only re-implementation of the secondary-button look from the navigation links: in `src/gallery/Gallery.tsx` give each nav `<a href>` the classes `ds-button ds-button--secondary` (keep them as links, not `Button` components, since the Button usage rule says not to use buttons for navigation); delete the duplicated visual declarations (`border`, `border-radius`, `background`, `color`, `text-decoration`, and the `:hover` background and underline) from `.gallery-nav a` and `.gallery-nav a:hover` in `src/gallery/gallery.css`, leaving only list layout; add `text-decoration: none` to `.ds-button` in `src/components/components.css` so the class renders correctly on anchors; accept the resulting small visual changes (rounded-rectangle instead of pill shape, minimum height `--size-control-height`) and verify the links still scroll to their sections, keep the shared focus ring when reached by Tab, stay wrapped without horizontal overflow at 375px, and that `npm test`, `npm run build` and the `dist/` gallery-string check pass per Constitution III and plan: Constitution Check III, "gallery composes them and contains no one-off styling" (contradicts)
