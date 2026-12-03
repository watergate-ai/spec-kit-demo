# Contract: Stored data (`localStorage`)

The only persistence the app has (Constitution VI). Changing this shape requires a new `version` and a
migration rule here.

- **Key**: `budget-tracker`
- **Value**: JSON, version 1:

```json
{
  "version": 1,
  "budget": 10000,
  "expenses": [
    { "id": "m3x9k2-4f8a1c2d", "description": "Obiad", "amount": 2550, "date": "2026-12-03", "category": "food" }
  ]
}
```

## Read rules (`loadState`)

| Situation | Result | UI |
|-----------|--------|----|
| Key absent | `empty` | Normal empty states, no notice |
| `getItem` throws (storage disabled) | `unavailable` | Empty state + notice "Pamięć przeglądarki jest niedostępna. Dane nie zostaną zapisane." |
| Not JSON, not an object, `version !== 1` | `corrupt` | Empty state + notice "Zapisanych danych nie udało się odczytać. Zaczynasz od nowa." |
| `budget` not `null` and not an integer in 1…100 000 000 | `corrupt` | as above |
| `expenses` not an array, or any item fails: `id` non-empty string and unique; `description` string, trimmed length 1–100; `amount` integer 1…100 000 000; `date` valid `LocalDate` (any month); `category` one of the four | `corrupt` | as above |
| All valid | `ok` | Data shown |

Unknown extra properties are ignored. Validation is all-or-nothing (no partial salvage).

## Write rules (`saveState`)

- Called after every successful `setBudget` / `addExpense` / `deleteExpense`; never on initial load,
  so a corrupt document is only replaced once the student changes something.
- Writes the full document with `version: 1`.
- `setItem` throwing (quota, disabled) → returns `false`; UI shows "Nie udało się zapisać danych. Zmiany
  znikną po odświeżeniu strony." In-memory state continues to work.

## Privacy

No other key is read or written; nothing is sent over the network (FR-016, SC-009).
