# Contract: Tracker screen (UI)

Default view of the app (`main.tsx` renders `<Tracker/>` unless the dev-only `#gallery` hash applies).
All copy is Polish and lives in `src/tracker/text.ts`. Every visual comes from shared components and tokens.

## Layout

Max width `--size-content-max`; cards in a CSS grid
`repeat(auto-fit, minmax(min(100%, var(--size-card-min)), 1fr))`, so one column at 375px and more on desktop.

```text
<main>
  h1  "Budżet studenta"   + subtitle month, e.g. "grudzień 2026"
  [notice region, role="status"]  — storage notices (corrupt / unavailable / save failed)
  Card h2 "Podsumowanie"            SummaryCard
  Card h2 "Budżet miesięczny"       BudgetForm
  Card h2 "Dodaj wydatek"           ExpenseForm
  Card h2 "Wydatki w tym miesiącu"  ExpenseList
  Card h2 "Wydatki według kategorii" Breakdown
</main>
```

Order puts the summary first so the answer to "how much is left" is the first thing read.

## SummaryCard

- Rows (definition list): "Budżet" → budget or "—"; "Wydano" → spent; "Pozostało" → remaining.
- No budget: the "Pozostało" row is replaced by EmptyState — title "Nie ustawiono budżetu",
  description "Ustaw miesięczny budżet, aby zobaczyć, ile pieniędzy zostało."
- Overspent: remaining shown with its minus sign plus `Badge tone="error"` "Przekroczono budżet".

## BudgetForm

- `Input` label "Kwota budżetu (zł)", `inputMode="decimal"`, prefilled with the current budget as
  `25,50`-style text when set; `Button` primary type submit: "Ustaw budżet" / "Zmień budżet".
- Invalid → error under the field (data-model messages); previous budget unchanged. Valid → saved,
  field keeps the new value.

## ExpenseForm

- Fields: `Input` "Opis" (`maxLength` not set, so the 100-char rule shows its message); `Input`
  "Kwota (zł)" `inputMode="decimal"`; `Input type="date"` "Data" with `min`=1st of month, `max`=today,
  default today; `Select` "Kategoria" options Jedzenie/Transport/Edukacja/Inne, default Jedzenie.
- `Button` primary type submit "Dodaj wydatek". Enter in any field submits. The `<form>` has
  `noValidate` (as does BudgetForm) so native `min`/`max` checks never pre-empt the Polish field errors.
- On failure: every invalid field shows its own error; focus moves to the first invalid field; nothing saved.
- On success: expense added, description and amount cleared, date reset to today, category kept,
  focus returns to "Opis" for the next entry.

## ExpenseList

- Empty month: EmptyState "Brak wydatków w tym miesiącu", description "Dodaj pierwszy wydatek
  w formularzu powyżej."
- Otherwise `<ul>`; each item shows description, formatted date, category name (`Badge tone="neutral"`)
  and amount, plus `Button variant="destructive"` "Usuń" with
  `aria-label="Usuń wydatek: {opis}, {kwota}, {data}"`. Deletion is immediate. After deleting, focus moves
  to the next item's delete button, else the previous one, else the list heading.

## Breakdown

- Spent = 0: EmptyState "Brak danych do podziału", description "Podział na kategorie pojawi się po
  dodaniu wydatków."
- Otherwise four `ProportionBar`s in fixed order with `valueText` "{kwota} ({procent}%)".

## Accessibility and responsiveness (FR-019–021)

- Tab order follows the layout; all controls are native; focus ring from tokens (feature 001).
- Errors are linked to their fields (`Input`/`Select` `error` prop). Notices use `role="status"`.
- No horizontal scrolling at 375px; long descriptions wrap (`overflow-wrap: anywhere`).
