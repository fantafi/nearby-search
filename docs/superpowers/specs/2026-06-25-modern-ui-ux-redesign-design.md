# Modern UI/UX Redesign Design

## Goal

Upgrade the nearby amenities MVP into a more polished, modern product surface while preserving the current workflow:

- Enter an address.
- Search nearby amenity groups.
- View results with distance and actions.
- Use a map for spatial context.
- Fall back to sample data when no Google Maps API key is configured.

The approved direction is **Productive Map Console A2**: a focused utility interface with a large map canvas, a compact command/results column, quick filters below search, and detailed settings behind a settings icon.

## Design Principles

- **Tool first, not landing page:** the first screen remains the usable search app, with no marketing hero.
- **Map as spatial anchor:** the map stays visually dominant on desktop and appears immediately after controls on mobile.
- **Fast common actions:** category and radius filters are visible as quick chips so users do not open settings for routine filtering.
- **Quiet detailed settings:** advanced controls live behind a settings icon and open as a popover or drawer.
- **Dense but readable:** results should scan quickly without feeling cramped.
- **Accessible controls:** buttons, filters, popovers, result selectors, and map markers need keyboard and screen-reader states.

## Information Architecture

### Left Command Column

The left column contains:

1. App header with a compact location mark and the title `Tiện ích quanh địa điểm`.
2. Settings icon button in the header.
3. Search row with the address input and `Tìm` button on the same line.
4. Quick filter area:
   - Category chips: `Tất cả`, `Trường học`, `Siêu thị/chợ`, `Bệnh viện`, `Công viên`, `Quán ăn`.
   - Radius chips: `1 km`, current/default `5 km`, `10 km`.
   - A compact summary such as `5 km · 10/nhóm`.
5. Result summary strip, for example `6 địa điểm trong bán kính 5 km` and fallback/data-source status when relevant.
6. Result list with one highlighted/selected card style and compact rows/cards for the remaining items.

### Settings Surface

The settings icon is the only entry point for detailed settings. It opens:

- Desktop: a right-aligned popover or compact drawer anchored near the icon.
- Mobile: a bottom sheet or full-width panel below the header/search controls.

Detailed settings include:

- Radius selector with all supported values.
- Max results per group.
- Category toggles for all amenity groups.
- Optional data/source status copy, including API key/sample-data state.

Quick filters and settings must stay synchronized. Changing a quick radius chip updates the detailed radius selector. Toggling categories in settings updates quick chips.

### Map Area

The map remains the main canvas on desktop.

Map chrome includes:

- `Bản đồ minh hoạ` or Google map label.
- Count pill such as `6 điểm`.
- Radius pill such as `5 km`.
- Stronger markers with clear selected state.
- Existing fallback behavior for missing/failed Google Maps.

Map marker clicks still select the corresponding result.

### Results

Results should feel more modern and easier to scan:

- Category label, name, address, distance, and actions remain visible.
- The selected or highest-priority item can use a fuller card.
- Secondary items can use compact cards/rows.
- Links `Mở Maps` and `Chỉ đường` remain separate from the selection button.
- Empty states should stay compact, not large promotional blocks.

## Visual System

### Palette

Use a cool, clean utility palette:

- App background: light blue-gray, close to `#edf3f6`.
- Primary surface: white.
- Text: deep slate/navy.
- Muted text: slate gray.
- Primary accent: teal/green around `#0f766e`.
- Category colors continue from the current domain colors.

Avoid a one-note teal UI. Category chips should preserve distinct color identities.

### Typography

- Keep system sans-serif or current Inter-like fallback stack.
- Tight, readable app heading.
- Deliberate smaller UI typography for filters, chips, settings labels, and result metadata.
- No viewport-width font scaling.
- Letter spacing stays `0` except tiny uppercase metadata labels where a small positive spacing is acceptable.

### Shape And Elevation

- Cards and controls use restrained radii, roughly 10-14px.
- Avoid nesting cards inside cards.
- Use subtle shadows only for important surfaces: search controls, settings popover, selected result, map canvas.
- The map canvas can have a stronger frame than ordinary result cards.

### Icons

- Use lucide icons where available.
- Settings icon should be the primary settings affordance.
- Search may remain text-only (`Tìm`) because the label is short and clear.
- Result actions keep icon + label treatment for clarity.

## Interaction Rules

### Search

- Address input and `Tìm` remain on one row on desktop and mobile down to 320px.
- Loading disables address input and search submit.
- Starting a new search clears selected place.

### Quick Filters

- Category chips filter the current visible results and map markers immediately using already loaded places.
- `Tất cả` re-enables all categories.
- Category chip changes also update the pending enabled categories for the next search.
- Radius chips update radius quickly:
  - Narrower radius may immediately hide loaded places farther than the selected distance.
  - Wider radius cannot invent new provider results, so the UI should indicate that another search will refresh the expanded radius.
- Filter changes should be visibly reflected in the quick summary and settings panel.
- Search results and map markers must not become internally inconsistent.

For this MVP, prefer a clear split: quick filters can narrow or categorize already loaded results immediately, while a new search refreshes the provider-backed result set.

### Settings

- Settings opens from the icon button.
- The icon button needs `aria-expanded` and `aria-controls`.
- The settings surface closes via the icon, Escape, outside click, or an explicit close button where practical.
- Mobile settings should not block the search row permanently.

### Selection

- Selecting a result highlights both result and map marker.
- Selecting a marker highlights the result.
- Link clicks in a result do not select the card.

## Responsive Behavior

### Desktop

- Two-column layout:
  - Left command/results column around 380-430px.
  - Right map column fills remaining space.
- Map is sticky or fixed-height within viewport.
- Settings opens as a compact popover/drawer without shifting the map.

### Mobile

- Stack order:
  1. Header/search/settings icon.
  2. Quick filters.
  3. Map.
  4. Results.
- Search input and `Tìm` stay on the same row at 320px.
- Quick chips wrap cleanly without horizontal overflow.
- Settings opens as a sheet/panel that fits the viewport.
- Results remain readable without buttons overlapping text.

## Testing And QA

Automated coverage should verify:

- App title, address input, search button, settings icon, and quick filter controls render.
- Clicking settings icon opens the detailed settings panel.
- Quick category chips update pending settings/summary.
- Quick radius chips update pending settings/summary.
- Quick filters keep result list and map marker visibility in sync.
- Search fallback still returns sample results without an API key.
- Expanding radius clearly indicates that another search is needed to fetch more results.

Manual browser QA should verify:

- Desktop first viewport is not blank and has no framework overlay.
- Console has no relevant errors or warnings.
- Search fallback flow shows sample-data notice and results.
- Settings opens/closes correctly.
- Quick filters are touch-friendly.
- Desktop layout keeps map dominant and results readable.
- 375px and 320px mobile viewports have no horizontal overflow.

## Non-Goals

- No new backend or live POI provider changes.
- No route planning or multi-stop itinerary features.
- No account, saved places, or persistence.
- No marketing landing page.
- No large new visualization library.

## Acceptance Criteria

- The redesigned app matches the approved Productive Map Console A2 direction.
- Settings are accessible only through the settings icon, not as a full always-visible panel.
- Quick filters for common criteria are visible below search.
- Search, fallback sample data, map, results, and directions links continue working.
- Desktop and mobile layouts are verified in the browser.
- `pnpm test:run`, `pnpm lint`, and `pnpm build` pass.
