# Category Tabs Filter Design

## Goal

Replace the current category chip filter box with a tab-style category view switcher.

The user approved a single-select tab model:

- `Tất cả`
- `Trường học`
- `Siêu thị/chợ`
- `Bệnh viện`
- `Công viên`
- `Nhà hàng, quán ăn`

Clicking each tab changes the currently visible map markers and result groups.

## Behavior

Category tabs are a view control, not an advanced search setting.

- Default tab is `Tất cả`.
- `Tất cả` shows all currently available places within the active radius and advanced settings.
- A category tab shows only that category in map and results.
- Switching tabs should not require a new provider search.
- Radius quick controls remain below the tabs and continue updating `settings.radiusKm`.
- Advanced settings stay behind the gear icon and continue controlling provider/search criteria.

## Accessibility

Use semantic tabs:

- Category container uses `role="tablist"`.
- Each category view option uses `role="tab"`.
- The active tab uses `aria-selected="true"`.
- Tabs remain buttons for keyboard and click behavior.

## Scope

Expected changes:

- `src/App.tsx`: add active category tab state and apply it when building visible places/result categories.
- `src/components/QuickFilters.tsx`: replace category chip group with tablist UI and add props for the active tab.
- `src/components/QuickFilters.test.tsx`: update tests for tab semantics and tab switching.
- `src/App.test.tsx`: update integration expectations so category tab clicks view a single category instead of toggling categories off.

Non-goals:

- No provider changes.
- No settings panel redesign.
- No new package.
- No route/state persistence.
