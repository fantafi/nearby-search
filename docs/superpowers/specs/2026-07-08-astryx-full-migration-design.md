# Astryx Full Migration Design

## Goal

Redesign the nearby amenities app around Astryx components and layout conventions instead of the current custom Atlas/Tailwind surface.

The selected direction is a full Astryx frame redesign: `AppShell` as the root, a multi-panel `Layout` for search/results/map/detail, Astryx form and list primitives for controls and records, and the neutral Astryx theme wired at the app root.

This migration should preserve the existing search behavior, Google Maps behavior, sample-data fallback, category filtering, settings, result selection, and external Maps/directions links.

## Current Context

The app is a client-only React, TypeScript, Vite, and Tailwind project. It currently has:

- `App.tsx` owning address search state, settings, active category tab, visible places, and selected place state.
- `SearchBar.tsx`, `QuickFilters.tsx`, `SettingsPanel.tsx`, `ResultsPanel.tsx`, and `MapView.tsx` as UI boundaries.
- `MapView.tsx` rendering either a real Google Map or an illustrative fallback map.
- A selected-place map detail rail that works for result clicks and marker clicks.
- Tests covering domain logic, providers, hooks, component interactions, map behavior, and styling contract.
- Astryx packages installed: `@astryxdesign/core`, `@astryxdesign/theme-neutral`, and `@astryxdesign/cli`.

Most UI is now handcrafted Tailwind classes using the Atlas palette. The migration should remove Atlas as the primary design system and make Astryx the visible and structural UI layer.

## Chosen Approach

Use the Astryx tool UI archetype: application shell plus master-detail panels.

The root becomes:

- `Theme` with `neutralTheme`.
- `AppShell height="fill" contentPadding={0}`.
- A single `Layout height="fill"` inside the shell.

The layout regions are:

- Start panel: search, quick filters, settings controls, notices, result summary, and grouped result rows.
- Main content: map canvas as the dominant region.
- End panel: selected-place inspector when a place is selected.

This is a larger UX shift than a one-for-one component replacement. It makes the app feel like a dense operational tool, aligns with Astryx "frame first" guidance, and moves selected-place detail out of a small map overlay into a proper inspector panel on desktop.

## Non-Goals

- No provider changes.
- No address autocomplete.
- No current-location button.
- No saved places, accounts, backend, persistence, or search history.
- No route preview, travel-time calculation, or Places details expansion.
- No replacement of Google Maps with a different map provider.
- No new runtime package beyond the installed Astryx packages.

## Package And Theme Wiring

`src/main.tsx` should import Astryx base styles before the app styles:

- `@astryxdesign/core/reset.css`
- `@astryxdesign/core/astryx.css`
- `@astryxdesign/theme-neutral/theme.css`

The React tree should wrap `<App />` in Astryx `Theme` using `neutralTheme` from `@astryxdesign/theme-neutral/built`.

`package.json` should declare Astryx theme wiring so `astryx doctor` can identify the selected theme:

- `astryx.theme` should point to the neutral theme.

If custom CSS remains, it should be minimal and limited to app-specific map surfaces, viewport sizing, and test-only accessibility contracts. It should not recreate an alternate component system.

## Component Mapping

### Application Frame

`App.tsx` should replace the custom grid root with Astryx:

- `AppShell` for the outer app frame.
- `Layout` for the map tool layout.
- `LayoutPanel` for the start and end panels.
- `LayoutHeader` for the page title and summary actions.
- `LayoutContent` for the map region.
- `Section`, `VStack`, `HStack`, and `Grid` for internal grouping where Astryx layout primitives fit.

The header should carry the existing Vietnamese title, "Tiện ích quanh địa điểm". The settings controls should become a compact panel section rather than a floating custom dropdown.

### Search

`SearchBar.tsx` should move from native input/button markup to:

- `TextInput` with the visible label "Địa chỉ".
- `Button` for submit.
- `TextInput.status` for validation errors.

The search form should still prevent submit while loading and keep the existing `onSubmit` contract.

### Filters

`QuickFilters.tsx` should become a compact Astryx filter section:

- `TabList` for category view selection, because there are six categories and overflow behavior matters on small screens.
- `SegmentedControl` for the 1/5/10 km radius shortcut, because it is a three-option mode control.
- Astryx `Text` for current result summary.
- `Banner status="warning"` for "Tim lai de cap nhat tieu chi tim kiem."

The primary desktop design remains a visible category selector, not a hidden menu. On mobile, `TabList` overflow behavior should keep the control usable without horizontal page overflow.

### Settings

`SettingsPanel.tsx` should use:

- `Selector` for radius.
- `Selector` for max results per category.
- `CheckboxList` and `CheckboxListItem` for enabled categories.
- `FormLayout` inside a `Section` for spacing and grouping.

Settings should remain immediate-apply controls. There is no save button.

### Results

`ResultsPanel.tsx` should use dense rows instead of cards:

- `List` with `hasDividers` and compact density.
- `ListItem` for each place.
- Category identity appears in group headers and in the selected-place inspector, not repeated on every row.
- `Token` for distance.
- `IconButton`, `Button`, or `Link` for Maps/directions actions, avoiding nested interactive controls inside a clickable `ListItem`.

To avoid nested interactive targets, use non-clickable `ListItem` rows with a selection `Button` in the label/start area and external action buttons or links in end content.

Empty category groups should use `EmptyState` or compact Astryx text inside the list region.

### Map

`MapView.tsx` should keep the map-provider responsibilities:

- Load Google Maps when a key exists.
- Render fallback map when no key exists or Google fails.
- Render markers.
- Call `onSelectPlace(place)` for marker clicks.
- Fit bounds and pan selected Google markers as it does today.

The map chrome should migrate to these Astryx primitives:

- `Token` for "Google Map" / "Ban do minh hoa".
- `Token` for point count and radius.
- `EmptyState` for the no-center map state.

There are two acceptable map-specific exceptions to the "Astryx components only" goal:

- A native DOM element for the Google Maps container, because the Google Maps API requires an element ref.
- Dynamic marker positioning/styles in the fallback map, because marker coordinates and Google marker icons are external visualization concerns.

Those exceptions should stay isolated inside `MapView.tsx`.

### Selected Place Detail

On desktop, selected-place detail should move from a map overlay rail to a right `LayoutPanel`.

The inspector should include:

- Place name.
- Distance.
- Address.
- Category.
- Primary directions action.
- Secondary open Maps action.
- Close or clear-selection action.

Use:

- `LayoutPanel` for the inspector surface, with an inner `Section` for content grouping.
- `Heading` / `Text`.
- `MetadataList` for distance, category, and address.
- `Button` for `Chi duong`.
- `Link` or secondary `Button` for `Mo Maps`.
- `IconButton` for close.

On mobile, the selected detail should render as a clear section below the map and above the result rows. It should not overlay the map on mobile.

## Data Flow

Data ownership should stay mostly unchanged:

1. `App` creates the Google and sample providers.
2. `useNearbySearch` owns address, settings, loading, notices, errors, center, places, and search actions.
3. `App` derives `visiblePlaces`, `visibleGroupedPlaces`, `resultsPanelCategories`, `visibleSelectedPlace`, and `searchRefreshNeeded`.
4. `SearchBar`, `QuickFilters`, and `SettingsPanel` receive controlled values and callbacks.
5. `ResultsPanel` and `MapView` both call `onSelectPlace(place)`.
6. `App` passes `visibleSelectedPlace` to the detail inspector and to `MapView` for marker state.

No new global state or persistence is required.

## Responsive Contract

Desktop, roughly 1100px and wider:

- Start panel is fixed-width, around 380px to 420px.
- Map region fills remaining space.
- End inspector panel appears when a place is selected, around 340px to 380px.
- Result list scrolls independently from the map.

Tablet:

- Start panel and map remain usable without compressing text.
- Inspector can overlay, collapse below, or replace the right panel if horizontal space is insufficient.

Mobile:

- Search and filters appear first.
- Map remains prominent and has stable height.
- Results remain scannable rows.
- Selected detail appears as a clear section in flow or a bounded overlay.
- No horizontal overflow at 320px or 375px widths.

## Styling Rules

- Prefer Astryx component props and variants.
- Prefer Astryx layout primitives over handcrafted layout wrappers.
- Use tokens and Astryx theme values rather than Atlas custom colors for general UI.
- Keep `AMENITY_COLORS` only for map/category visualization if no Astryx semantic token maps cleanly to category colors.
- Remove Atlas-specific Tailwind theme extensions and CSS variables if they are no longer used.
- Keep app-specific CSS small and documented.
- Do not nest cards inside cards.
- Do not wrap result rows in cards.

## Error Handling

Existing error behavior should remain:

- Empty address and provider validation still surface through `SearchBar`.
- Missing Google API key still uses sample places and fallback map.
- Google load/auth failure still falls back to the illustrative map.
- Sample-data notice remains visible through an Astryx `Banner`.
- If filters hide the selected place, `App` clears or suppresses the inspector.
- External Maps and directions links remain ordinary links with `target="_blank"` and `rel="noreferrer"`.

## Accessibility

Astryx components should provide base accessibility for inputs, selectors, checkbox lists, segmented controls, buttons, lists, and banners.

The migration must preserve or improve:

- Accessible app title.
- Search field label.
- Error message association for address errors.
- Category selector label.
- Settings control labels.
- Result selection names.
- External link names for `Mo Maps` and `Chi duong`.
- Selected detail close action name.
- Fallback markers as buttons with selected state.

Avoid nested interactive controls inside a single interactive row.

## Testing

Automated tests should be updated to target user-visible roles/names instead of Atlas class names.

Required coverage:

- App renders title, search, settings/filter controls, map, and results shell.
- Search submit still calls the hook/provider flow.
- Address validation is announced through the Astryx input status.
- Category selection filters visible results.
- Radius shortcuts/settings update settings.
- Enabled category checkbox list updates settings.
- Sample-data/fallback notice renders as a banner.
- Result row selection updates selected place.
- Map marker selection updates selected place.
- Selected inspector renders place name, distance, address, directions, and Maps actions.
- Clearing selection hides the inspector.
- Google map behavior tests continue to cover load, marker, fit, and pan behavior.
- Fallback map behavior tests continue to cover marker rendering and selection.

Verification commands:

- `pnpm lint`
- `pnpm test:run`
- `pnpm build`
- `pnpm exec astryx doctor`

Manual QA:

- Load without an API key and confirm sample mode works.
- Search with blank input and confirm validation.
- Change category, radius, result count, and enabled categories.
- Select a result and select a marker.
- Confirm detail inspector actions open the correct URLs.
- Check desktop, tablet, 375px, and 320px widths.
- If a valid Google Maps key is available, confirm real Google markers, fit bounds, and selected-place pan still work.

## Acceptance Criteria

- The main visible UI is built with Astryx components and theme.
- The app uses `AppShell` and `Layout` as the frame.
- Search, filters, settings, results, notices, empty states, and selected detail use Astryx primitives.
- Results are dense rows, not card-wrapped list items.
- The map remains functional in Google and fallback modes.
- Existing domain/provider behavior is preserved.
- Atlas-specific colors/classes are removed from general UI.
- Tests, lint, and build pass.
- Astryx doctor has no failures; any remaining warning is documented with a reason.
