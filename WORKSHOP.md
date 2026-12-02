# Scenariusz prowadzącego (60 min)
Każdy blok poleceń uruchamiaj osobno w Claude Code. Przeczytaj wynik i zatwierdź go przed kolejnym. Nie są to polecenia powłoki.

## 0–10 min: slajdy
Pytanie do sali: kto odpowiada za decyzje AI? Pokaż pusty starter.

## 10–14 min: zasady
```text
/speckit-constitution Establish principles for a small student budgeting app: simplicity, strict TypeScript, reusable UI components, a single source of design tokens, keyboard accessibility, local-only data, integer grosz amounts, and tests for financial calculations. Every feature must have acceptance criteria. No backend, authentication or external services. Avoid unnecessary dependencies.
```

## 14–30 min: feature 1 — Design System
```text
/speckit-specify Create a reusable design system for a student budget app, not the budgeting functionality itself. Provide a visual component gallery showing colour, typography, spacing, buttons, inputs, cards, badges and empty states. Use a clean light interface with a restrained teal accent, responsive layouts, visible keyboard focus and readable contrast. Document usage rules and demonstrate default, disabled and error states. Acceptance: the gallery works at 375px and desktop widths; components share one token source and are reusable by later features.
```
```text
/speckit-plan Use the existing React, TypeScript and Vite starter. CSS custom properties in src/styles/tokens.css, shared components in src/components/ui, gallery in src and usage guidance in docs/design-system.md. No UI library. Keep the gallery small; use semantic HTML and system fonts.
```
```text
/speckit-tasks
```
```text
/speckit-implement
```
```text
/speckit-converge
```
Pokaż galerię, tokeny i komponenty. Uruchom npm run build. Zapisz checkpoint Git, ale dopilnuj, aby kolejne prace bazowały na tym samym kodzie. Jeśli narzędzie używa osobnych gałęzi, zintegruj ukończoną funkcję z gałęzią bazową przed następną specyfikacją.

## 30–49 min: feature 2 — Budget Tracker
```text
/speckit-specify Build a Polish-language monthly student budget tracker using the existing design system and preserving its gallery. Users can set a positive monthly budget, add expenses with description, positive PLN amount, date and category (food, transport, education, other), delete expenses and see total spent, remaining budget and category breakdown for the current local calendar month. Persist data across reloads. Reject invalid amounts. Acceptance example: budget 100 PLN, expenses 25.50 and 10 PLN yield 35.50 spent and 64.50 remaining. Show empty states. No accounts, backend or external APIs.
```
```text
/speckit-plan Reuse docs/design-system.md, existing tokens and shared UI components. Keep React and TypeScript; use localStorage with a versioned schema and safe parsing, integer grosz arithmetic, local calendar dates, and Vitest for pure calculation and validation tests. Use simple CSS bars for category totals. Preserve gallery via a simple view toggle. No new runtime dependencies.
```
```text
/speckit-tasks
```
```text
/speckit-analyze
```
```text
/speckit-implement
```
```text
/speckit-converge
```
W razie problemów popraw spec/plan/tasks przed implementacją. W terminalu: `npm run build`, `npm test`, `npm run dev`. Sprawdź przykład 100 PLN oraz odświeżenie strony.

## 49–55 min: change request
Wariant minimalny, jeśli wystarczy czasu: nowa osobna specyfikacja.
```text
/speckit-specify Extend the existing budget dashboard with an overspending warning when expenses exceed the monthly budget. Show the exact excess in PLN and reuse the existing status badge and tokens. At equality do not warn. Keep all existing calculations and persistence behaviour unchanged.
```
```text
/speckit-plan Reuse existing calculation helpers and UI components. Add boundary tests for below, equal and above budget.
```
Następnie `/speckit-tasks`, `/speckit-implement`, `/speckit-converge`. Jeśli brak czasu, pokaż tylko zmiany w specyfikacji i planie. Opcjonalne `/speckit-clarify` po specify, `/speckit-checklist` po plan, `/speckit-analyze` po tasks.

## 55–60 min: podsumowanie
Porównaj specyfikację z działającą aplikacją. Czy nowe UI używa istniejących tokenów? Czy testy przechodzą? Co AI zdecydowało samodzielnie? 

## Plan B
Przed wydarzeniem wykonaj pełną próbę i zachowaj lokalne checkpointy po Design Systemie oraz MVP. Ten starter nie zawiera gotowej implementacji. Jeżeli generowanie trwa za długo, przejdź do własnego checkpointu i jasno powiedz o tym publiczności. Nie prezentuj niezweryfikowanego kodu jako działającego.
