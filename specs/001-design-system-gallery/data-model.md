# Data Model: Design System & Component Gallery

No data is stored or fetched. These are the static structures the design system is built from.

## Design value (token)

A named visual constant defined in `src/design/tokens.ts`.

| Field | Description |
|-------|-------------|
| group | One of: `color`, `font`, `space`, `radius`, `size` |
| name | Short role-based key, e.g. `accent`, `text-muted`, `3` (unique within its group) |
| value | The literal (hex colour, rem length, font stack, unitless weight) |
| role | Human-readable purpose shown in the gallery (colour tokens) |

Rules:
- CSS variable name is derived as `--{group}-{name}`; the name is unique within its group, so the full variable name is unique across the file.
- Colour tokens are named by role (`accent`, `error`), not by hue (`teal-700`).
- Every colour used as text or as a component boundary has a declared contrast pair (see below).

### Contrast pair (test data)

| Field | Description |
|-------|-------------|
| foreground | Colour token name |
| background | Colour token name |
| minimum | 4.5 (normal text), 3 (large text, boundaries, focus ring, disabled text) |

Used only by `contrast.test.ts`; the values come from tokens, never duplicated.

## Component

A reusable interface element in `src/components/`.

| Field | Description |
|-------|-------------|
| name | Button, Input, Card, Badge, EmptyState |
| variants | e.g. Button: primary / secondary / destructive; Badge: neutral / positive / warning / error |
| states | default, disabled, error (only where applicable; see table) |
| usageRule | Text shown in the gallery: when to use, when not to |

| Component | Variants | States demonstrated |
|-----------|----------|---------------------|
| Button | primary, secondary, destructive | default, disabled (destructive covers the error/danger meaning) |
| Input | single text field with label, optional hint | default, disabled, error |
| Card | plain, with heading | default |
| Badge | neutral, positive, warning, error | default (each tone) |
| EmptyState | with and without action | default |

State transitions: none beyond native hover, focus and disabled behaviour.

## Gallery section

A labelled area of the gallery page.

| Field | Description |
|-------|-------------|
| id | colour, typography, spacing, buttons, inputs, cards, badges, empty-states |
| heading | Visible section title (also the anchor target) |
| samples | The variants/states rendered, drawn from the token source or the components |
| usageRule | Present on every component section (FR-008) |

Relationships: a section renders either token groups (foundations) or one Component with each of its
variants and states. Sections never define styles of their own beyond layout.
