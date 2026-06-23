# Nearby Amenities Search Web App Design

## Summary

Build a Vietnamese-language web app that lets a user enter an address, search for nearby amenities, and compare results on a split map/list interface. The first version is a client-only MVP that uses Google Maps and Places when an API key is configured, and falls back to clear sample data when the key is missing or the API cannot be used.

## Goals

- Let users enter a free-form address and search nearby amenities.
- Show five amenity groups: schools, supermarkets/markets, hospitals, parks, and restaurants/food shops.
- Display distance from the searched location for each result.
- Show results on both a map and a grouped result list.
- Provide quick actions to open each place in Google Maps or directions.
- Support adjustable settings for search radius, result limit, and enabled amenity groups.
- Default to a 5 km radius and up to 10 results per amenity group.
- Use Vietnamese UI copy and metric units.
- Keep the app usable without a Google API key by showing sample data with a visible fallback notice.

## Non-Goals

- User accounts, saved locations, or search history.
- Backend proxy, server-side quota management, or database persistence.
- Offline map tiles or full offline search.
- Autocomplete address search in the first version.
- Ratings, opening hours, and rich place details beyond the core fields required for the MVP.

## Chosen Approach

Use a client-only web app with Google Maps JavaScript API, Geocoding, and Places support when a valid key exists. The app will expose a provider interface so the search workflow can call either a Google-backed provider or a sample-data provider through the same contract.

This keeps the first version small and fast to build while preserving a clean path to a future backend proxy if production key protection, caching, or quota controls become necessary.

## Implementation Target

Use React, TypeScript, and Vite for the frontend app. Use Vitest and React Testing Library for automated tests. The app reads the Google Maps API key from `VITE_GOOGLE_MAPS_API_KEY`.

## User Experience

The primary screen uses a split layout:

- Left sidebar: title, address input, search button, settings access, selected amenity chips, and result cards.
- Right main area: map centered on the searched address with markers colored by amenity group.
- Mobile layout: address search at the top, map below it, and results below the map.

The address input and `Tìm` button sit on the same row. Search customization lives in a Settings panel opened from a settings icon. The sidebar shows a compact summary such as `5 nhóm tiện ích · 5 km · tối đa 10 kết quả/nhóm`.

Each result card shows:

- Place name.
- Amenity group.
- Address.
- Distance from the searched location.
- Quick action to open Google Maps or directions.

## Settings

Settings include:

- Search radius, default 5 km.
- Maximum results per amenity group, default 10.
- Toggle controls for the five amenity groups.

Changing settings does not automatically search unless the user submits again. This makes the workflow predictable and avoids surprising API calls.

## Data Flow

1. User enters an address and clicks `Tìm`.
2. The app validates that the address is not empty.
3. The active provider geocodes the address into a center coordinate.
4. The provider searches enabled amenity groups within the selected radius.
5. Raw provider results are normalized into the app's place model.
6. Distances are calculated from the center coordinate and results are sorted by nearest first.
7. The UI renders the center point, map markers, grouped results, loading state, empty states, or errors.

If no Google API key is configured, or if Google returns a key/permission/quota failure, the app switches to sample data and shows a visible banner explaining that sample data is being used. The sample provider treats the submitted address as display context, uses a fixed demo coordinate in Vietnam, and returns curated sample places around that demo coordinate.

## Components And Modules

`SearchBar`

- Renders the free-form address input and `Tìm` button on one row.
- Validates empty input before triggering a search.
- Disables submit while loading.

`SettingsPanel`

- Opens from the settings icon.
- Controls radius, maximum results per group, and enabled amenity groups.
- Persists state only in the current browser session for the MVP.

`MapView`

- Renders Google Map when the Maps API is available.
- Shows the searched center coordinate and amenity markers.
- Uses consistent marker colors by amenity group.
- Highlights the corresponding result when a marker is selected.

`ResultsPanel`

- Renders result cards grouped by amenity type, with a nearest-first ordering inside each group.
- Shows empty states for groups without results.
- Provides Google Maps or directions links for each place.

`PlaceProvider`

- Defines a common interface for searching by address and settings.
- Has two implementations: Google provider and sample provider.

`placeNormalizer`

- Converts raw Google or sample records into the app's place model.
- Calculates distances.
- Builds Google Maps links.
- Groups and sorts places.

`useNearbySearch`

- Owns search state: address, settings, loading, error, fallback status, center coordinate, and normalized results.
- Selects the Google provider when configured and falls back to sample data when necessary.

## Place Model

Each normalized place has:

- `id`: stable local identifier.
- `name`: display name.
- `category`: one of `school`, `market`, `hospital`, `park`, `food`.
- `address`: display address.
- `location`: latitude and longitude.
- `distanceMeters`: distance from the searched center.
- `mapsUrl`: link to open the place in Google Maps.
- `directionsUrl`: link for directions from Google Maps.
- `source`: `google` or `sample`.

## Error And Empty States

- Empty address: show inline validation under the input and do not call a provider.
- Address cannot be geocoded: show `Không xác định được địa chỉ này`.
- No results in radius: keep the map centered and show empty state per group.
- Missing API key: use sample data and show `Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API`.
- Google key, billing, permission, or quota error: show a configuration warning and use sample data.
- Loading: disable the search button and show loading affordances in the map and result list.
- Slow or unavailable map: keep the result list usable if normalized data is available.

## Testing

Automated tests should cover:

- Distance calculation and nearest-first sorting.
- Grouping by amenity category.
- Google Maps and directions URL generation.
- Provider selection: Google provider when configured, sample provider when key is missing.
- Fallback behavior when the Google provider reports a configuration or quota error.
- Search input validation.
- Settings changes for radius, result limit, and enabled categories.
- Rendering for result cards, empty states, loading state, and fallback notice.

Manual browser QA should cover:

- Desktop split-view layout.
- Mobile stacked layout.
- Search with sample data when no API key exists.
- Configured-key path if a Google API key is available.
- Clicking result action links.
- Marker/list selection behavior.

## Environment

The app reads the Google Maps API key from `VITE_GOOGLE_MAPS_API_KEY`.

The API key should be restricted by allowed HTTP referrers before any public deployment.

## Future Extension Points

- Add a backend proxy to protect the API key and cache common searches.
- Add address autocomplete.
- Add ratings, opening hours, phone numbers, and photos.
- Add saved searches or bookmarked places.
- Add route time estimates instead of straight-line distance.
