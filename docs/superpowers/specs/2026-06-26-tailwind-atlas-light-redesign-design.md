# Tailwind Atlas Light Redesign Design

## Goal

Refresh the nearby amenities MVP with the approved **Atlas Light** direction and move the UI styling to Tailwind CSS. The app should feel modern, bright, and easier to operate while preserving the current workflow:

1. Enter an address.
2. Search nearby amenities.
3. Adjust quick filters.
4. Open detailed settings from the gear icon.
5. Compare nearby places by distance on the map and in the result list.

## Approved Visual Direction

The user selected option **A: Atlas Light** from the visual companion.

Atlas Light is a clean map-console UI:

- Bright white and cool sky backgrounds.
- Deep charcoal text for strong readability.
- Teal primary action for search and selected states.
- Small coral and blue accents for category contrast.
- A compact command sidebar paired with a dominant map canvas.
- Result rows that are calm and scannable instead of card-heavy.

This should replace the current mint-heavy look with a sharper, more contemporary product UI.

## Layout

Desktop:

- Use a two-column shell.
- Left column contains header, search, quick filters, settings popover, notice, and results.
- Right column is the sticky map, visually dominant.
- Keep the search input and `Tìm` button on the same row.
- Keep quick filters directly under search.
- Keep settings behind the gear icon only.

Mobile:

- Collapse to a single column.
- Header, search, and quick filters appear first.
- Map appears before results.
- Settings opens as a full-width panel below the header/search area.
- No horizontal overflow at 320px.

## Tailwind Implementation Direction

Add Tailwind CSS to the Vite app and use it as the primary styling layer:

- Configure Tailwind in the existing Vite/React setup.
- Move app layout, spacing, typography, colors, shadows, and responsive behavior into Tailwind utility classes.
- Keep only minimal global CSS for base document styles, map fallback custom effects if needed, and shared variables that are awkward to express inline.
- Prefer component-level class composition in React over a large custom stylesheet.
- Preserve semantic markup and accessible labels.

The redesign should not add a new UI framework or component library.

## Components

### App Shell

- Header uses a compact brand lockup with a modern map-pin mark.
- Gear icon remains the settings trigger.
- The shell uses stable grid/flex dimensions so the map and results do not jump when settings open.

### Search Bar

- Address input and `Tìm` button remain one row.
- Primary button uses high-contrast deep teal or charcoal.
- Error text remains directly below the row and spans both columns.

### Quick Filters

- Category chips use lighter filled states and clear active states.
- Radius chips remain visually related but distinct.
- The refresh hint stays visible when a provider-backed search needs to be run again.

### Settings Panel

- Opens from the gear icon.
- Desktop panel reads as a polished popover/control surface.
- Mobile panel becomes a full-width surface that does not hide the main search workflow.

### Results Panel

- Keep grouped categories, but reduce visual clutter.
- Each result should prioritize:
  - Place name.
  - Distance.
  - Address.
  - Compact map and directions actions.
- Selected row should be obvious but calm.
- Avoid repeating unnecessary labels inside each result row.

### Map View

- Keep provider behavior unchanged.
- Update fallback map colors to match Atlas Light: sky grid, white overlay pills, teal/coral/blue markers.
- Map chrome should sit above fallback markers without overlap.

## Data Flow

No data-flow changes:

- `useNearbySearch` remains the source of address, settings, loading, notices, center, and places.
- Quick filters continue calling `searchState.updateSettings`.
- Search still captures submitted settings so the refresh-needed hint remains accurate.
- `visiblePlaces`, grouping, and selected place logic remain in `App`.
- Map and results both receive the same filtered place list and selected place id.

## Error Handling

Preserve existing behavior:

- Empty/invalid address errors stay on the search form.
- Fallback sample-data notice remains visible.
- Google Maps loading failure still falls back to the local map visualization.
- Disabled loading states remain for the search input and button.

## Testing And QA

Automated checks:

- Add or update style contract tests for Tailwind/Atlas Light signals.
- Keep existing component tests passing.
- Run `pnpm test:run`.
- Run `pnpm lint`.
- Run `pnpm build`.

Browser QA:

- Start local dev server.
- Verify desktop layout.
- Search `Dinh Độc Lập, Quận 1, TP.HCM`.
- Confirm sample notice, map, results, filters, settings, and selected state work.
- Confirm quick filters update visible results and markers.
- Confirm settings opens/closes without shifting the desktop map.
- Check 375px and 320px mobile widths for search-row stability and no horizontal overflow.

## Non-Goals

- No backend or provider changes.
- No saved places, accounts, routing, or persistence features.
- No dark mode in this pass.
- No marketing landing page.
- No new map library.
- No major copy rewrite beyond labels needed for clearer UI.

## Acceptance Criteria

- The UI clearly follows the approved Atlas Light direction.
- Tailwind CSS is installed/configured and used as the primary styling layer.
- The app feels cleaner, brighter, and easier to scan than the current version.
- Search, filters, settings, map, result selection, and external map links keep working.
- The search button remains on the same row as the input.
- Settings remain behind the gear icon.
- Automated verification and browser QA pass.
