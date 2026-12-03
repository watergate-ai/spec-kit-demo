# Contract: Design Tokens

`src/design/tokens.ts` is the only file allowed to contain literal design values.

## Groups and CSS variable naming

| Group | Variable pattern | Contents |
|-------|------------------|----------|
| color | `--color-{role}` | bg, surface, text, text-muted, accent, accent-hover, accent-on, border, border-strong, focus, error, error-on, error-bg, positive, positive-bg, warning, warning-bg, neutral, neutral-bg, disabled-bg, disabled-text, disabled-border |
| font | `--font-{name}` | family, size-sm, size-md, size-lg, size-xl, weight-regular, weight-strong, line-height |
| space | `--space-{step}` | 1 to 7 on a consistent scale (e.g. 0.25rem to 3rem) |
| radius | `--radius-{name}` | sm, md, pill |
| size | `--size-{name}` | content-max, card-min, focus-ring-width, focus-ring-offset, control-height |

`font-family` is a system font stack; external or web fonts are not allowed (FR-015).

## Text styles

A text style is a named combination of font tokens, exported from `tokens.ts` as `textStyles`. Each
is shown in the gallery typography section (FR-003).

| Style | Size token | Weight token | Typical use |
|-------|------------|--------------|-------------|
| title | `--font-size-xl` | `--font-weight-strong` | Page title |
| heading | `--font-size-lg` | `--font-weight-strong` | Section and card headings |
| body | `--font-size-md` | `--font-weight-regular` | Default text |
| small | `--font-size-sm` | `--font-weight-regular` | Hints, captions |
| label | `--font-size-sm` | `--font-weight-strong` | Field labels, badges |

Exact numeric values are chosen at implementation, subject to the rules below. Palette values and
verified ratios are recorded in [research.md](../research.md) (D5).

## Rules

1. Colour tokens are named by role, not hue.
2. No colour literal (`#hex`, `rgb(`, `hsl(`) appears in any file under `src/` except `tokens.ts`.
3. Every `var(--x)` referenced in a `.css` file corresponds to a token defined in `tokens.ts`.
4. In `.css` files, `font-family` is only set through `var(...)`, and the only length literals are
   `0` and `1px` (borders). All other spacing, size, radius and type values come from tokens.
5. `applyTokens()` runs before first render so no component renders without its variables.
6. Contrast pairs declared in `contrast.test.ts` must meet: 4.5:1 normal text; 3:1 large text,
   component boundaries, focus ring, and disabled text.
7. Changing a value in `tokens.ts` is the only edit needed to restyle all components and the gallery.

## Enforcement

| Rule | Check |
|------|-------|
| 2 | `tokens.test.ts` scans source files for colour literals |
| 3 | `tokens.test.ts` extracts `var(--...)` names from CSS and compares to token names |
| 4 | `tokens.test.ts` scans CSS for `font-family` and length literals |
| 6 | `contrast.test.ts` asserts each pair's ratio |
| 5, 7 | Quickstart manual steps |
