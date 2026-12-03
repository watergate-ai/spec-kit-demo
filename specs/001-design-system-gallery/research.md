# Research: Design System & Component Gallery

All Technical Context items are resolved; there were no open NEEDS CLARIFICATION items. The decisions
below record the choices that shape the design.

## D1. Token source: typed TypeScript module, emitted as CSS custom properties

- **Decision**: `src/design/tokens.ts` holds every colour, type, spacing, radius and size value as a
  typed `as const` object. At startup `applyTokens()` writes them to `:root` as `--group-name`
  variables. All CSS uses only `var(--...)`.
- **Rationale**: One file is the single source (FR-013). The gallery can enumerate the same object to
  draw swatches, so documentation cannot drift from reality. Contrast tests import the same values.
  Strict typing catches misspelt token names in TS.
- **Alternatives considered**: A `tokens.css` file as source (simpler, but the gallery and tests would
  have to parse CSS to list values); a token build tool such as Style Dictionary (new dependency,
  violates Principle I); CSS-in-JS (new dependency).

## D2. Styling: plain CSS with variables, no framework

- **Decision**: Hand-written CSS in `components.css` and `gallery.css`; no Tailwind, no CSS modules
  config, no library.
- **Rationale**: Five small components do not justify tooling. Vite handles plain CSS imports natively.
- **Alternatives considered**: Tailwind (dependency, utility literals fight the token rule); CSS Modules
  (works in Vite with no dependency but adds naming indirection with no benefit at this size).

## D3. Responsiveness without media-query literals

- **Decision**: Layouts use CSS grid with `repeat(auto-fit, minmax(min(100%, var(--size-card-min)), 1fr))`
  and a `--size-content-max` cap, so no breakpoint pixel values are needed.
- **Rationale**: CSS variables cannot be used inside `@media` conditions; avoiding media queries keeps
  every size in the token source and satisfies 375px and desktop with one rule set.
- **Alternatives considered**: `@media (min-width: 640px)` with a literal (breaks the one-source rule);
  container queries (unnecessary here).

## D4. Dev-only gallery

- **Decision**: In `main.tsx`, `if (import.meta.env.DEV && location.hash === '#gallery')` dynamically
  imports the gallery; otherwise the existing placeholder app renders. In a production build the DEV
  flag is a compile-time `false`, so the branch and the gallery chunk are removed.
- **Rationale**: Satisfies FR-016 with no router and no config. The hash lets a developer switch between
  gallery and app in dev without a second HTML entry.
- **Verification**: After `npm run build`, grep `dist/` for a gallery-only string to confirm absence.
- **Alternatives considered**: A second HTML entry point (extra Vite config); a router (dependency);
  an env-variable toggle (easy to forget, can leak into production).

## D5. Palette (light, restrained teal)

- **Decision**: Neutral cool-grey surfaces with a single teal accent (`#0f766e`) used for primary actions,
  links and focus. Status colours (positive, warning, error) are used only for badges and error states.
- **Verified contrast** (computed with the WCAG 2.1 relative-luminance formula):

  | Pair | Ratio | Required |
  |------|-------|----------|
  | Text `#1f2937` on surface `#ffffff` | 14.68 | 4.5 |
  | Muted text `#4b5563` on surface `#ffffff` | 7.56 | 4.5 |
  | White on error `#b42318` (destructive button) | 6.57 | 4.5 |
  | Error text `#b42318` on `#fef3f2` | 6.05 | 4.5 |
  | Input border `#76808c` on surface `#ffffff` | 4.01 | 3.0 |
  | Muted text `#4b5563` on page `#f6f8f8` | 7.09 | 4.5 |
  | White on accent `#0f766e` | 5.47 | 4.5 |
  | Accent text on white | 5.47 | 4.5 |
  | Error text `#b42318` on white | 6.57 | 4.5 |
  | Positive `#166534` on `#dcfce7` | 6.49 | 4.5 |
  | Warning `#92400e` on `#fef3c7` | 6.37 | 4.5 |
  | Neutral `#374151` on `#e5e7eb` | 8.33 | 4.5 |
  | Input border `#76808c` on page `#f6f8f8` | 3.76 | 3.0 |
  | Focus ring `#0b5f58` on white / page | 7.52 / 7.06 | 3.0 |
  | Disabled text `#6b7280` on `#e5e7eb` | 3.90 | 3.0 (clarified) |

  Disabled borders (`#9ca3af`, 2.54) fall under the disabled exemption; disabled controls are
  distinguished by fill and text colour, not border alone.
- **Rationale**: Every pair clears its threshold, and the numbers become the assertions in
  `contrast.test.ts`, so a later palette edit that breaks contrast fails a test.
- **Alternatives considered**: Lighter teal `#14b8a6` (fails 4.5:1 with white text).

## D6. Not relying on colour alone

- **Decision**: Badges carry a text label plus a leading symbol per tone (e.g. check, warning sign,
  cross); input errors carry a message and an error icon glyph in addition to red styling.
- **Rationale**: FR-009. Symbols are plain text characters in the markup, so no icon dependency.

## D7. Accessibility mechanics

- **Decision**: Use native `button` and `input`/`label`. Disabled uses the native `disabled` attribute so
  focus skips it. Inputs connect label (`htmlFor`), hint and error via `useId`, with `aria-invalid` and
  `aria-describedby`. Focus ring uses `:focus-visible` with a token colour and offset.
- **Rationale**: Native semantics satisfy FR-011 with the least code.

## D8. Testing approach without new dependencies

- **Decision**: Vitest in the default Node environment tests (a) contrast ratios of declared token pairs,
  (b) that no colour literal exists outside `tokens.ts` and no `font-family` or length literal (other
  than `0` and `1px`) exists in CSS, (c) that every `var(--x)` used in CSS is defined by the token
  source. Source files are read with `import.meta.glob(..., { query: '?raw' })` so tests need no Node
  type definitions (`@types/node` is not a project dependency). Keyboard and 375px/desktop behaviour is checked by the manual quickstart.
- **Rationale**: Adding jsdom and Testing Library would violate Principle I for a five-component
  library whose behaviour is native-element-based. Revisit if components gain real logic.
- **Alternatives considered**: jsdom + Testing Library; Playwright (both new dependencies).
