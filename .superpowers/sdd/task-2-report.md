# Task 2 Report: Migrate Search, Filter, And Settings Controls

## Status

DONE

## Scope Completed

- Migrated `SearchBar` from native input/button markup to Astryx `TextInput` and `Button`.
- Migrated `QuickFilters` from custom tab/radius controls to Astryx `TabList`, `Tab`, `SegmentedControl`, `SegmentedControlItem`, `Text`, and `Banner`.
- Migrated `SettingsPanel` from native selects and checkbox layout to Astryx `Selector`, `CheckboxList`, `CheckboxListItem`, `FormLayout`, and `Section`.
- Updated the three component test files to assert Astryx-accessible behavior while preserving the same public props.
- Added test-environment shims in `src/test/setup.ts` for `matchMedia` and canvas context behavior required by Astryx loading/spinner internals in jsdom.

## TDD Record

### RED

Added the required failing behavior tests from the brief:

- `SearchBar.test.tsx`: verifies the visible address label and submit button.
- `QuickFilters.test.tsx`: verifies category selection and quick-radius accessibility.
- `SettingsPanel.test.tsx`: verifies labeled selectors and amenity group rendering.

Ran:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/SearchBar.test.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx
```

Observed expected RED:

- `QuickFilters` failed because the old radius controls were buttons rather than Astryx radio semantics.
- `SettingsPanel` failed because the old amenity list did not expose the expected grouped Astryx structure.

### GREEN

Implemented the Astryx control migrations, then updated pre-existing tests that had been tightly coupled to native/select or old custom-tab semantics so they asserted the real installed Astryx accessibility surface instead.

Also added jsdom shims for:

- `window.matchMedia`
- `HTMLCanvasElement.prototype.getContext`

This was necessary because Astryx loading and spinner internals use those browser APIs during tests.

## Verification

Focused component tests:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/SearchBar.test.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx
```

Result: 3 test files passed, 12 tests passed.

TypeScript/lint verification:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm lint
```

Result: passed.

## Notes On Astryx API Differences

The brief described tab queries using `role="tab"`, but the installed Astryx `TabList` implementation exposes tab buttons as accessible `button` elements with `aria-current="page"` for the selected state. I preserved the intended behavior and labels and adjusted the tests to the real local package behavior, per instructions.

The installed Astryx `Selector` also uses a button-like `combobox` trigger rather than a native `<select>`, so the interaction test was updated to open the listbox and choose an option by accessible role.

## Self-Review

- Public props for all three components remain unchanged.
- Astryx copy and values from the brief were preserved.
- Test changes stayed scoped to these controls plus the shared test setup required to make Astryx internals run under jsdom.
- No unrelated files were modified or reverted.

## Files Changed

- `src/components/SearchBar.tsx`
- `src/components/SearchBar.test.tsx`
- `src/components/QuickFilters.tsx`
- `src/components/QuickFilters.test.tsx`
- `src/components/SettingsPanel.tsx`
- `src/components/SettingsPanel.test.tsx`
- `src/test/setup.ts`

## Concerns

None.

## Review Follow-up

- Fixed the `QuickFilters` category selector label by adding `aria-label="Danh mục tiện ích"` to the Astryx `TabList`.
- Updated `src/components/QuickFilters.test.tsx` and `src/App.test.tsx` to assert the real accessible name and current Astryx roles/controls.
- Kept `src/test/setup.ts` scoped to a guarded jsdom shim, with a short note explaining the canvas patch is for Astryx spinner/loading internals.

### Verification

Focused control test:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/QuickFilters.test.tsx
```

Result: passed, 6 tests.

Full test run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run
```

Result: passed, 12 files / 81 tests.

Lint:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm lint
```

Result: passed.

Build:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm build
```

Result: passed.

Astryx doctor:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm exec astryx doctor
```

Result: passed with 1 warning about missing `@astryxdesign/theme-*` packages and no failures.
