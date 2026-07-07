# Task 4 Report: Migrate Result Rows To Astryx List

## Summary

Migrated `ResultsPanel` from custom card/article markup to Astryx `List` / `ListItem` rows with separate focusable targets for selection, Maps, and directions. Replaced raw layout wrappers with Astryx stack primitives to match the project migration constraint.

## RED

Updated `src/components/ResultsPanel.test.tsx` first to assert:

- category results render as a named list row group
- each row exposes a dedicated select button
- Maps and directions remain independent links
- empty enabled categories render the compact empty-state copy from the brief

Failing command:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/ResultsPanel.test.tsx
```

Observed failures:

- no accessible `list` role named `Nhà hàng` because the component still rendered custom card/article markup
- empty-state assertions failed because the old copy was `Chưa có kết quả trong bán kính này.`

## GREEN

Implemented Astryx row anatomy in `src/components/ResultsPanel.tsx`:

- `Stack` section wrapper for panel spacing
- `List` with compact density and dividers per category
- `ListItem` rows with `Button` in `startContent`
- `Token` plus action links in `endContent`
- compact `EmptyState` for empty categories
- `HStack` / `VStack` wrappers in place of raw layout `div`s

Follow-up test fix:

- adjusted test fixtures to satisfy `PlacesByCategory` typing while preserving the same runtime assertions

Passing commands:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/ResultsPanel.test.tsx
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm lint
```

## Files Changed

- `src/components/ResultsPanel.tsx`
- `src/components/ResultsPanel.test.tsx`

## Self-Review

- Kept `ResultsPanelProps` unchanged.
- Preserved separate focus targets for select, Maps, and directions.
- Avoided raw layout `div` wrappers in `ResultsPanel`.
- Kept changes scoped to owned files only.
- Verified the focused suite and project type-check both pass.

## Concerns

- The category header now uses shortened list labels in `ResultsPanel` (`Nhà hàng`, `Siêu thị`) so the list accessible name matches the task brief. If later UI copy wants full category labels everywhere, this panel may need a dedicated shared display-label helper instead of a local map.
