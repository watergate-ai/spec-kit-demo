# Quickstart: validating the budget tracker

Proves the feature end to end. Details of behaviour are in [contracts/ui.md](contracts/ui.md),
[contracts/storage.md](contracts/storage.md) and [data-model.md](data-model.md); this file only lists
how to check them.

## Prerequisites

- Node.js 22.12+, npm. From the repository root: `npm ci`.

## 1. Automated gates (Constitution II, VIII; FR-022; SC-001, SC-004, SC-006, SC-008)

```bash
npm test         # all suites pass: feature-001 token/contrast suites + src/budget/*.test.ts
npm run build    # tsc --noEmit (strict) + vite build succeed
```

Expected: the `src/budget` suites include the cases listed per module in
[contracts/budget-core.md](contracts/budget-core.md); `tokens.test.ts` still passes, which proves the
new CSS uses tokens only (FR-017).

## 2. Manual / Playwright scenarios

Run `npm run dev`, open `http://localhost:5173/` with an empty `localStorage`
(DevTools → Application → Local Storage → clear key `budget-tracker`).

| # | Steps | Expected | Covers |
|---|-------|----------|--------|
| 1 | Open the app | Polish UI, `<html lang="pl">`; no-budget empty state, empty list, empty breakdown; spent 0,00 zł | FR-001, FR-015, US1-1 |
| 2 | Add expense "Kawa", 5, today, Jedzenie *before* setting a budget | Listed; spent 5,00 zł; remaining still shows the no-budget empty state | US1-1, FR-003 |
| 3 | Delete "Kawa". Set budget `100`. Add "Obiad" `25,50` Jedzenie and "Bilet" `10` Transport | Budget 100,00 zł; spent 35,50 zł; remaining 64,50 zł; breakdown Jedzenie 25,50 zł (72%), Transport 10,00 zł (28%) | SC-001, US4 |
| 4 | Try amounts `""`, `0`, `-5`, `abc`, `10,999`, `25 zł`, `1000001` | Each rejected with its Polish message under "Kwota (zł)"; list unchanged | FR-004, SC-004 |
| 5 | Try budget `0` and `abc` | Message under the budget field; budget stays 100,00 zł | FR-002, US1-5 |
| 6 | Try date tomorrow, and the last day of the previous month | Rejected with the date messages | FR-003, US2-5 |
| 7 | Add `0,1` and `0,2` (any category), then check spent | Increases by exactly 0,30 zł | FR-006 |
| 8 | Delete "Bilet" | Gone immediately, no dialog; spent 25,80 zł (25,50 + 0,30 from row 7) | FR-007, US3 |
| 9 | Add expenses totalling more than the budget | Negative remaining with "Przekroczono budżet" badge (symbol + text) | FR-008, FR-020 |
| 10 | Reload | Identical budget, list and totals | FR-013, SC-005 |
| 11 | In DevTools set `budget-tracker` to `{"version":9}` and reload | No crash; empty state plus the "could not read" notice | FR-014, US5-2 |
| 12 | In DevTools add a stored expense dated in the previous month (valid shape), reload | Not in list/totals; still present in storage after the next action | FR-011, US2-7 |
| 13 | Keyboard only (Tab/Shift+Tab/Enter/Space): set budget, add an expense, delete it | All reachable with visible focus; errors announced via field description; delete button name includes the expense | FR-019, SC-007 |
| 14 | Resize to 375px and 1280px | No horizontal scroll, nothing clipped; long description (100 chars) wraps | FR-021, SC-007 |
| 15 | DevTools → Network during rows 1–10 | No requests beyond the dev server's own module/HMR loads; nothing carries user data | FR-016, SC-009 |
| 16 | Open `http://localhost:5173/#gallery` | Gallery renders all feature-001 sections as before, plus Select and Proportion bar sections | FR-018, SC-008 |
| 17 | `npm run build && npx vite preview`, open `/#gallery` | Tracker shown, not the gallery (dev-only rule preserved) | FR-018 |
| 18 | Temporarily change `color.accent` in `src/design/tokens.ts`, view tracker and gallery, revert | Both reflect the change | US6-2 |
