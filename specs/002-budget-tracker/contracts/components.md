# Contract: New shared components

Additions to the design system from feature 001 (`specs/001-design-system-gallery/contracts/components.md`).
Same shared rules apply: native elements, token-only styling, no budgeting logic or amounts computed
inside (they receive display-ready text and numbers via props). Existing components are not changed.

## Select

```ts
type SelectOption = { value: string; label: string };
type SelectProps = {
  label: string;                 // required visible label
  options: readonly SelectOption[];
  hint?: string;
  error?: string;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'style' | 'id' | 'children'>;
```

- Renders `<label>` + native `<select>` bound by a generated id; hint/error linked via
  `aria-describedby`; `error` sets `aria-invalid="true"` and shows the message with the ⚠ symbol —
  identical structure and classes to `Input` (`ds-field`, `ds-field--error`, `ds-field__control`).
- Same height, border, focus ring and disabled styling as `Input`.

## ProportionBar

```ts
type ProportionBarProps = {
  label: string;      // e.g. "Jedzenie"
  valueText: string;  // e.g. "30,00 zł (75%)" — the accessible, colour-independent meaning
  ratio: number;      // 0–1, clamped; drives bar width only
};
```

- Renders label and `valueText` as visible text, then a track with a filled bar whose width is
  `ratio × 100%` (inline percentage). The bar is `aria-hidden="true"`; the text carries the meaning
  (FR-009, FR-020).
- Track uses `--color-neutral-bg`, fill uses `--color-accent`; height and radius from tokens.
- Long labels wrap; no overflow at 375px.

## Gallery additions

Two sections appended after "Empty states"; existing sections unchanged.

| Component | Use when | Avoid when |
|-----------|----------|------------|
| Select | Choosing one value from a short fixed list with a visible label | More than ~10 options, or yes/no choices |
| ProportionBar | Showing a part of a whole next to its exact number | As the only carrier of the value, or for progress over time |

Demonstrated states: Select default, disabled and error; ProportionBar at 0 %, a middle value and 100 %.
