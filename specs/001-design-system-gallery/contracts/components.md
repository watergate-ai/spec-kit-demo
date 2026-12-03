# Contract: Components

The public surface later features rely on. Signatures are the contract; internals may change.
All components are function components exported from `src/components/`, accept only the props below,
and contain no budgeting logic or amounts (FR-014).

## Shared rules

- Render native elements (`button`, `input`, `label`, `p`, `section`) so keyboard behaviour is built in.
- Styling uses only token-derived CSS variables; no inline colour or size literals.
- Extra standard attributes are passed through where stated so callers can add `onClick`, `name`, etc.

## Button

```ts
type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'destructive'; // default 'primary'
  children: React.ReactNode;                          // visible label (required)
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'>;
```

- Default `type="button"`.
- `disabled` sets the native attribute: not focusable, not activatable, visibly distinct.
- Activates with Enter and Space; shows a focus ring on `:focus-visible`.

## Input

```ts
type InputProps = {
  label: string;      // required visible label
  hint?: string;      // helper text below the field
  error?: string;     // when present: error state with message
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className' | 'style' | 'id'>;
```

- Label is bound to the input; hint and error are linked with `aria-describedby`.
- `error` sets `aria-invalid="true"` and shows the message with an error symbol (not colour alone).
- `disabled` sets the native attribute with distinct styling.

## Card

```ts
type CardProps = {
  heading?: string;               // rendered as a heading element
  headingLevel?: 2 | 3 | 4;       // default 3
  children: React.ReactNode;
};
```

- Long headings and content wrap without overflowing the card at 375px.

## Badge

```ts
type BadgeProps = {
  tone?: 'neutral' | 'positive' | 'warning' | 'error'; // default 'neutral'
  children: React.ReactNode;                           // text label (required)
};
```

- Each tone renders a leading symbol plus the text; meaning never depends on colour alone.

## EmptyState

```ts
type EmptyStateProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;   // typically a <Button>
};
```

- Renders title, optional description and optional action in a centred, wrapping layout.

## Gallery usage rules (displayed content)

Each component section shows a rule in this shape: **Use when** / **Avoid when**. Initial rules:

| Component | Use when | Avoid when |
|-----------|----------|------------|
| Button | One clear action per control; primary once per view | Navigation to another place; several primaries side by side |
| Input | Collecting a single value with a visible label | Using placeholder text as the label |
| Card | Grouping related content into one scannable block | Nesting cards inside cards |
| Badge | Short status labels (1-2 words) | Long sentences or as a clickable control |
| EmptyState | A list or area has no content yet and the next step is clear | Hiding errors or loading states |
