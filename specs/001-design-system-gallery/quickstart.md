# Quickstart: Validate the Design System & Gallery

Prerequisites: Node.js 22.12+, `npm install` done. No other setup.

## 1. Automated checks

```bash
npm test          # contrast + token-source tests pass
npm run build     # strict type-check and production build succeed
```

Expected: all tests green; build completes without type errors.

## 2. Open the gallery (development only)

```bash
npm run dev
```

Open the printed local URL with `#gallery` appended (e.g. `http://localhost:5173/#gallery`).
Without the hash, the placeholder app shows instead.

Expected: sections for colour, typography, spacing, buttons, inputs, cards, badges and empty states,
each labelled; component sections show a usage rule (US1, US2, FR-001 to FR-008).
Using the in-page navigation, a developer finds any section and all its states in under 30 seconds
(SC-001); time one lookup.

## 3. States

In the buttons and inputs sections confirm default and disabled states; in inputs confirm the error
state shows a visible message and symbol. Confirm each badge tone shows a symbol and text, not colour
only. Click a disabled button: nothing happens (FR-005, FR-006, FR-009).

## 4. Keyboard (US3)

Using only Tab, Shift+Tab, Enter and Space:
1. Tab through the page: every enabled control receives focus in visual order; disabled controls are
   skipped.
2. Every focused element shows a clearly visible focus ring.
3. A focused enabled button activates with Enter and with Space.

## 5. Responsive (US4)

Using browser dev tools device mode:
1. Set the viewport to 375px wide: no clipped or overlapping content and no horizontal page scroll
   (SC-002).
2. Set the viewport to 1280px: content is multi-column where sensible and lines stay readable.
3. Resize through a tablet width (about 768px): layout stays coherent.
4. Zoom text to 200%: no information is lost.

## 6. One token source (US5)

1. In `src/design/tokens.ts`, change the accent colour to a clearly different value (e.g. a purple).
2. Reload: all accent usages in the gallery change, nothing stays teal (SC-005).
3. Revert the change.

## 7. Production exclusion (FR-016)

```bash
npm run build
```

Expected: the build output under `dist/` contains no gallery chunk; searching it for a gallery-only
heading string (for example "Component gallery") finds nothing, and opening the production preview
(`npx vite preview`) with `#gallery` still shows the placeholder app.

## Done criteria

All seven steps behave as described; this maps to SC-001 to SC-006 and FR-001 to FR-016.
