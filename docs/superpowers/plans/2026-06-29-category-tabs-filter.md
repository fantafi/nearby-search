# Category Tabs Filter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert category quick filters into accessible single-select tabs that switch the visible results/map category without changing advanced search settings.

**Architecture:** Add a small `CategoryTab` state in `App` and pass it into `QuickFilters`. `QuickFilters` renders a `role="tablist"` for category views and keeps radius controls as segmented buttons.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, Vitest, Testing Library.

---

## File Structure

- Modify `src/App.tsx`: add `CategoryTab`, active tab state, visible category filtering, and tab props.
- Modify `src/components/QuickFilters.tsx`: render category tabs and call `onCategoryTabChange`.
- Modify `src/components/QuickFilters.test.tsx`: assert tab semantics and tab click behavior.
- Modify `src/App.test.tsx`: assert tab click filters visible category rather than toggling it off.

### Task 1: QuickFilters Tabs

**Files:**
- Modify: `src/components/QuickFilters.tsx`
- Modify: `src/components/QuickFilters.test.tsx`

- [x] Write failing tests for `role="tablist"`, active `aria-selected`, and category tab click callback.
- [x] Update `QuickFilters` props to accept `activeCategoryTab` and `onCategoryTabChange`.
- [x] Render category tabs with `role="tab"` and keep radius controls unchanged.
- [x] Run `pnpm test:run src/components/QuickFilters.test.tsx`.

### Task 2: App Integration

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

- [x] Write failing App test expectation for clicking `Công viên` tab to show only park results and two map markers.
- [x] Add active category tab state in `App`.
- [x] Apply tab filtering to `visiblePlaces` and `resultsPanelCategories`.
- [x] Pass tab props into `QuickFilters`.
- [x] Run `pnpm test:run src/components/QuickFilters.test.tsx src/App.test.tsx`.

### Task 3: Verification

**Files:**
- Modify only if verification reveals a specific issue.

- [x] Run `pnpm test:run`.
- [x] Run `pnpm lint`.
- [x] Run `pnpm build`.
- [x] Browser QA local app: click tabs, verify map/results switch category, verify radius still works, verify mobile width has no overflow.

## Self-Review

- Spec coverage: tabs, view-only behavior, radius controls, settings preservation, accessibility, tests, and QA are covered.
- Placeholder scan: no deferred implementation details remain.
- Type consistency: `CategoryTab` is `AmenityCategory | 'all'`.
