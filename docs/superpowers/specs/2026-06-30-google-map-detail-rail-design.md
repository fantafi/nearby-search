# Google Map Detail Rail Design

## Goal

Upgrade the map experience in the nearby amenities app so selecting a place feels useful inside the map, not only in the result list. The selected design is a shared detail rail inside `MapView`, with navigation as the primary action.

This pass improves the existing Google Maps integration. It does not add address autocomplete, current-location search, a backend, or a new provider.

## Current Context

The app is a React, TypeScript, and Vite client-only MVP. It already has:

- `App.tsx` owning search state, result filters, and selected place state.
- `MapView.tsx` rendering either a real Google Map when `VITE_GOOGLE_MAPS_API_KEY` exists or an illustrative fallback map when it does not.
- Google Places and Geocoding search through `GooglePlaceProvider`.
- Sample fallback data through `SamplePlaceProvider`.
- A normalized `Place` model with `name`, `address`, `location`, `distanceMeters`, `mapsUrl`, and `directionsUrl`.
- Result cards that can select a place and open Google Maps or directions links.

The current map shows markers and selected marker styling, but it does not provide a richer selected-place experience inside the map.

## Chosen Approach

Use a shared custom detail rail rendered by `MapView` for both the Google Map and fallback map.

`App` remains the owner of selection. It passes the valid selected place object, selected place id, `onSelectPlace`, and a new clear-selection callback into `MapView`. Clicks from either result cards or map markers update the same selected place state. The rail appears when the selected place is still visible in the current filtered result set.

This approach keeps the behavior consistent across configured and unconfigured API-key states, avoids Google-specific `InfoWindow` behavior, and keeps the implementation scoped to the existing component boundaries.

## User Experience

### Opening The Rail

The detail rail opens when the user:

- Clicks a place marker on the map.
- Clicks a place result in the list.

The rail does not auto-open after a new search. New searches continue to clear selection, so users start from an uncluttered map.

### Rail Content

The rail prioritizes navigation:

- Place name.
- Distance from the searched center.
- Address.
- A prominent `Chỉ đường` action using `place.directionsUrl`.
- A secondary `Mở Maps` action using `place.mapsUrl`.
- A small close control to hide the rail.

The rail should be compact enough to preserve map context. On desktop it sits inside the right side of the map. On narrow mobile screens it becomes a bottom overlay within the map frame, spans the available map width with internal padding, and uses a capped height with internal scrolling if the address text is long.

### Marker And Map Behavior

Selected markers should be visually stronger than unselected markers. Existing category colors remain recognizable.

When map data changes, the Google Map should fit bounds around the searched center and visible places. If there are no visible places, it centers on the searched coordinate. When selection changes, the map pans toward the selected place without recreating the map instance.

The fallback map should mirror the same selection model: marker clicks open the rail, result clicks open the rail, and selected markers are clear.

## Component Design

### `App.tsx`

`App` continues to own `selectedPlace`.

It should derive a valid selected place from `visiblePlaces`:

- If `selectedPlace` is present and still included in `visiblePlaces`, pass it to `MapView`.
- If it is no longer visible because of category tabs or settings filters, pass `null`.

`App` should add a clear-selection handler that sets `selectedPlace` to `null` and pass it into `MapView`.

### `MapView.tsx`

`MapView` gains:

- `selectedPlace: Place | null`.
- `onClearSelection: () => void`.

It keeps the current responsibilities:

- Render empty state when there is no center.
- Render Google Map when an API key exists and Maps loads successfully.
- Render fallback map when no key exists or Maps cannot be used.
- Render markers and call `onSelectPlace(place)` when markers are clicked.

It adds shared UI:

- A map detail rail displayed when `selectedPlace` is not `null`.
- A primary directions link and secondary Maps link.
- A close button that calls `onClearSelection`.

The rail should be implemented as ordinary React markup, not a Google Maps `InfoWindow`, so fallback and Google paths share behavior and tests.

## Data Flow

1. User searches an address.
2. Search resolves center and places through the existing provider flow.
3. `App` clears selection at search start as it does today.
4. User clicks a result card or map marker.
5. `App` updates `selectedPlace`.
6. `MapView` receives the valid selected place and shows the detail rail.
7. User clicks `Chỉ đường`, `Mở Maps`, another result, another marker, or closes the rail.

No new persisted state is required.

## Error Handling

The existing provider and fallback behavior remains unchanged:

- Missing API key uses sample data and fallback map.
- Google auth or load failure uses the illustrative map when possible.
- Geocode failures and generic provider errors remain handled by `useNearbySearch`.

If Google Maps fails after a place is selected, the fallback map still receives the same selected place and can continue showing the rail.

If filters make the selected place invisible, `App` passes no selected place to `MapView`, so the rail closes naturally.

## Accessibility

The rail should have a clear accessible label, such as `Chi tiết địa điểm đã chọn`.

The close control should have an accessible name, such as `Đóng chi tiết địa điểm`.

The two links should keep clear accessible names:

- `Chỉ đường`.
- `Mở Maps`.

Fallback markers remain buttons with `aria-pressed` reflecting selected state. Google markers continue to use marker titles, while list selection remains accessible through the existing result buttons.

## Responsive Requirements

Desktop:

- Rail is an overlay inside the map, aligned to the right.
- Rail does not cover all toolbar chrome.
- Map remains the dominant area.

Mobile:

- Rail stays inside the map section without horizontal overflow.
- Rail can move to the bottom of the map to preserve width.
- Links and close button remain comfortably tappable.

The search row, filters, and result list layout should not change as part of this feature.

## Testing

Automated tests should cover:

- `MapView` renders no rail when `selectedPlace` is `null`.
- `MapView` renders the rail when `selectedPlace` exists.
- The rail shows place name, distance, address, `Chỉ đường`, and `Mở Maps`.
- The prominent directions link uses `selectedPlace.directionsUrl`.
- The secondary Maps link uses `selectedPlace.mapsUrl`.
- Closing the rail calls `onClearSelection`.
- Fallback marker clicks still call `onSelectPlace(place)`.
- The fallback map renders the same rail as the Google map path.
- Google marker clicks still call `onSelectPlace(place)`.
- Selection changes do not recreate the Google map instance.

Verification commands:

- `pnpm test:run`
- `pnpm lint`
- `pnpm build`

Manual QA:

- Search with no API key and confirm sample fallback map, marker selection, list selection, and detail rail all work.
- Click `Chỉ đường` and `Mở Maps` from the rail and confirm link targets are correct.
- Switch category tabs and confirm the rail closes when the selected place is filtered out.
- Check desktop, 375px, and 320px widths for rail fit and no horizontal overflow.
- If a valid Google Maps API key is available locally, confirm Google Map markers open the rail and the map does not reset awkwardly on selection changes.

## Non-Goals

- No address autocomplete.
- No current-location button.
- No route preview or travel-time calculation.
- No backend proxy, persistence, accounts, saved places, or search history.
- No Google Maps `InfoWindow`.
- No new runtime dependency.

## Acceptance Criteria

- Click marker or result opens a detail rail inside the map.
- The rail works for both real Google Map and fallback map.
- The rail makes `Chỉ đường` the primary action and keeps `Mở Maps` secondary.
- The rail can be closed.
- Selected marker state remains clear.
- Google Map data fitting or panning improves map context without recreating the map on selection-only changes.
- Existing search, filters, fallback notices, result actions, and provider behavior continue to work.
