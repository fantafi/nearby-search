# Google Map Detail Rail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a navigation-first selected-place detail rail inside the map that works for both Google Maps and the fallback map.

**Architecture:** Keep `App.tsx` as the single owner of selected place state. Render a shared React detail rail in `MapView.tsx`, not a Google `InfoWindow`, so Google and fallback paths use the same UI and tests. Add Google map bounds fitting and selection panning without recreating the map instance on selection-only changes.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS utility classes, Vitest, React Testing Library, `@googlemaps/js-api-loader`, `lucide-react`.

---

## Source Spec

Design spec: `docs/superpowers/specs/2026-06-30-google-map-detail-rail-design.md`

## File Structure

- Modify `src/components/MapView.tsx`
  - Add `selectedPlace` and `onClearSelection` props.
  - Add a shared `SelectedPlaceRail` React helper inside the same file.
  - Render the rail in both Google and fallback map branches.
  - Add Google map fit-bounds and selected-place pan behavior.
- Modify `src/components/MapView.test.tsx`
  - Add tests for rail absence, rail content/actions, close behavior, fallback coverage, Google coverage, marker selection, map fit bounds, and selection pan.
  - Extend the fake Google Maps object with `LatLngBounds`, `fitBounds`, `panTo`, and `setCenter` methods.
- Modify `src/App.tsx`
  - Derive `visibleSelectedPlace` from `visiblePlaces`.
  - Add `handleClearSelection`.
  - Pass `selectedPlace` and `onClearSelection` to `MapView`.
- Modify `src/App.test.tsx`
  - Add integration tests proving result click opens the map rail and category filtering closes it.

No new file or runtime dependency is required.

## Task 1: Add Shared Detail Rail UI To `MapView`

**Files:**
- Modify: `src/components/MapView.tsx`
- Test: `src/components/MapView.test.tsx`

- [ ] **Step 1: Write failing `MapView` tests for the selected-place rail**

In `src/components/MapView.test.tsx`, change the import from React Testing Library so `within` is available:

```tsx
import { act, render, screen, waitFor, within } from '@testing-library/react';
```

Add these tests inside `describe('MapView', () => { ... })` before the existing Google-map tests:

```tsx
  it('does not render the selected place rail when no place is selected', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });

  it('renders a navigation-first selected place rail on the fallback map', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    const directions = within(rail).getByRole('link', { name: 'Chỉ đường' });
    const maps = within(rail).getByRole('link', { name: 'Mở Maps' });

    expect(rail).toHaveTextContent('Nhà hàng Ngon');
    expect(rail).toHaveTextContent('520 m');
    expect(rail).toHaveTextContent('160 Pasteur');
    expect(directions).toHaveAttribute('href', samplePlace.directionsUrl);
    expect(directions).toHaveClass('bg-atlas-teal');
    expect(maps).toHaveAttribute('href', samplePlace.mapsUrl);
  });

  it('closes the selected place rail from its close control', async () => {
    const user = userEvent.setup();
    const onClearSelection = vi.fn();

    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={onClearSelection}
        onSelectPlace={() => undefined}
      />,
    );

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    await user.click(within(rail).getByRole('button', { name: 'Đóng chi tiết địa điểm' }));

    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });

  it('renders the same selected place rail on the Google map path', async () => {
    const { googleMaps, mapConstructor } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    expect(within(rail).getByText('Nhà hàng Ngon')).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute(
      'href',
      samplePlace.directionsUrl,
    );
    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
  });
```

- [ ] **Step 2: Run the focused tests and verify they fail**

Run:

```bash
pnpm test:run src/components/MapView.test.tsx
```

Expected: FAIL because `MapView` does not render an element with role `complementary` and accessible name `Chi tiết địa điểm đã chọn`.

- [ ] **Step 3: Add the `MapView` prop contract and rail helper**

In `src/components/MapView.tsx`, add these imports:

```tsx
import { ExternalLink, MapPinned, X } from 'lucide-react';
import { formatDistance } from '../domain/geo';
```

Change `MapViewProps` to this exact shape:

```tsx
type MapViewProps = {
  apiKey: string;
  center: Coordinate | null;
  places: Place[];
  radiusKm: number;
  selectedPlace: Place | null;
  selectedPlaceId: string | null;
  onClearSelection: () => void;
  onSelectPlace: (place: Place) => void;
};
```

Add this helper above `export function MapView`:

```tsx
type SelectedPlaceRailProps = {
  place: Place;
  onClearSelection: () => void;
};

function SelectedPlaceRail({ place, onClearSelection }: SelectedPlaceRailProps) {
  return (
    <aside
      aria-label="Chi tiết địa điểm đã chọn"
      className="map-detail-rail absolute bottom-3 left-3 right-3 z-[4] max-h-[45%] overflow-auto rounded-atlas-lg border border-atlas-line bg-white/95 p-3 text-atlas-ink shadow-atlas backdrop-blur md:bottom-auto md:left-auto md:right-4 md:top-20 md:w-[min(280px,calc(100%-2rem))] md:max-h-[calc(100%-7rem)]"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-black text-atlas-tealDark">{formatDistance(place.distanceMeters)}</p>
          <h2 className="m-0 mt-1 text-base font-black leading-5 text-atlas-ink">{place.name}</h2>
        </div>
        <button
          type="button"
          aria-label="Đóng chi tiết địa điểm"
          className="grid size-8 shrink-0 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
          onClick={onClearSelection}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <p className="mb-3 text-sm font-semibold leading-5 text-atlas-muted">{place.address}</p>

      <div className="grid gap-2">
        <a
          href={place.directionsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chỉ đường"
          title="Chỉ đường"
          className="flex min-h-10 items-center justify-center gap-2 rounded-atlas bg-atlas-teal px-3 py-2 text-sm font-black text-white shadow-atlas-soft transition hover:bg-atlas-tealDark"
        >
          <MapPinned size={16} aria-hidden="true" />
          <span>Chỉ đường</span>
        </a>
        <a
          href={place.mapsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Mở Maps"
          title="Mở Maps"
          className="flex min-h-9 items-center justify-center gap-2 rounded-atlas border border-atlas-line bg-white px-3 py-2 text-sm font-black text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
        >
          <ExternalLink size={15} aria-hidden="true" />
          <span>Mở Maps</span>
        </a>
      </div>
    </aside>
  );
}
```

Change the component signature to include the new props:

```tsx
export function MapView({
  apiKey,
  center,
  places,
  radiusKm,
  selectedPlace,
  selectedPlaceId,
  onClearSelection,
  onSelectPlace,
}: MapViewProps) {
```

- [ ] **Step 4: Render the rail in both map branches**

In the Google map branch, render this just before `</section>`:

```tsx
        {selectedPlace ? <SelectedPlaceRail place={selectedPlace} onClearSelection={onClearSelection} /> : null}
```

In the fallback map branch, render the same rail after the fallback marker buttons and before `</section>`:

```tsx
      {selectedPlace ? <SelectedPlaceRail place={selectedPlace} onClearSelection={onClearSelection} /> : null}
```

- [ ] **Step 5: Update existing `MapView` test renders for the new required props**

For every existing `<MapView ... />` in `src/components/MapView.test.tsx` that is not specifically testing a selected place, add this prop pair:

```tsx
        selectedPlace={null}
        onClearSelection={() => undefined}
```

For the existing selected-marker test, use:

```tsx
        selectedPlace={samplePlace}
        onClearSelection={() => undefined}
```

- [ ] **Step 6: Run the focused tests and verify they pass**

Run:

```bash
pnpm test:run src/components/MapView.test.tsx
```

Expected: PASS for all `MapView` tests.

- [ ] **Step 7: Commit Task 1**

Run:

```bash
git add src/components/MapView.tsx src/components/MapView.test.tsx
git commit -m "feat: add map selected place rail"
```

## Task 2: Wire Selection And Clearing Through `App`

**Files:**
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

- [ ] **Step 1: Write failing integration tests for result-driven rail behavior**

In `src/App.test.tsx`, add these tests inside `describe('App', () => { ... })`:

```tsx
  it('opens and closes the map detail rail from a selected result', async () => {
    const user = userEvent.setup();
    const center = { lat: 10.776889, lng: 106.700806 };
    await renderAppWithSamplePlaces([buildFoodPlace(1, center)]);

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Quán ăn thử 1')).toBeInTheDocument();

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    await user.click(within(resultsPanel).getByRole('button', { name: 'Chọn Quán ăn thử 1' }));

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    expect(within(rail).getByText('Quán ăn thử 1')).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute(
      'href',
      'https://example.test/directions/1',
    );

    await user.click(within(rail).getByRole('button', { name: 'Đóng chi tiết địa điểm' }));

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });

  it('closes the map detail rail when the selected result is filtered out', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    await user.click(within(resultsPanel).getByRole('button', { name: 'Chọn Chợ Bến Thành' }));
    expect(screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Công viên' }));

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });
```

- [ ] **Step 2: Run `App` tests and verify they fail**

Run:

```bash
pnpm test:run src/App.test.tsx
```

Expected: FAIL because `App` does not pass `selectedPlace` and `onClearSelection` to `MapView` yet.

- [ ] **Step 3: Derive a valid visible selected place in `App.tsx`**

Replace the existing `selectedPlaceId` definition with this block:

```tsx
  const visibleSelectedPlace = useMemo(() => {
    if (!selectedPlace) {
      return null;
    }

    return visiblePlaces.find((place) => place.id === selectedPlace.id) ?? null;
  }, [selectedPlace, visiblePlaces]);
  const selectedPlaceId = visibleSelectedPlace?.id ?? null;
```

Add this callback after `handleSelectPlace`:

```tsx
  const handleClearSelection = useCallback(() => {
    setSelectedPlace(null);
  }, []);
```

- [ ] **Step 4: Pass the selected place and clear callback to `MapView`**

Update the `MapView` usage in `src/App.tsx` to include:

```tsx
          selectedPlace={visibleSelectedPlace}
          selectedPlaceId={selectedPlaceId}
          onClearSelection={handleClearSelection}
          onSelectPlace={handleSelectPlace}
```

The full prop block should be:

```tsx
        <MapView
          apiKey={googleMapsApiKey}
          center={searchState.center}
          places={visiblePlaces}
          radiusKm={searchState.settings.radiusKm}
          selectedPlace={visibleSelectedPlace}
          selectedPlaceId={selectedPlaceId}
          onClearSelection={handleClearSelection}
          onSelectPlace={handleSelectPlace}
        />
```

- [ ] **Step 5: Run `App` tests and verify they pass**

Run:

```bash
pnpm test:run src/App.test.tsx
```

Expected: PASS for all `App` tests.

- [ ] **Step 6: Commit Task 2**

Run:

```bash
git add src/App.tsx src/App.test.tsx
git commit -m "feat: wire map detail rail selection"
```

## Task 3: Add Google Map Fit Bounds And Selection Pan

**Files:**
- Modify: `src/components/MapView.tsx`
- Test: `src/components/MapView.test.tsx`

- [ ] **Step 1: Extend the fake Google Maps test double**

In `src/components/MapView.test.tsx`, replace `createFakeGoogleMaps()` with this version:

```tsx
function createFakeGoogleMaps() {
  const listenerRemove = vi.fn();
  const markerSetMap = vi.fn();
  const markerClickHandlers: Array<() => void> = [];
  const markerAddListener = vi.fn((eventName: string, handler: () => void) => {
    if (eventName === 'click') {
      markerClickHandlers.push(handler);
    }
    return { remove: listenerRemove };
  });
  const mapFitBounds = vi.fn();
  const mapPanTo = vi.fn();
  const mapSetCenter = vi.fn();
  const boundsExtend = vi.fn();
  const mapConstructor = vi.fn(function MockMap() {
    return {
      fitBounds: mapFitBounds,
      panTo: mapPanTo,
      setCenter: mapSetCenter,
    };
  });
  const markerConstructor = vi.fn(() => ({
    addListener: markerAddListener,
    setMap: markerSetMap,
  }));
  const latLngBoundsConstructor = vi.fn(function MockLatLngBounds() {
    return {
      extend: boundsExtend,
    };
  });

  return {
    googleMaps: {
      maps: {
        LatLngBounds: latLngBoundsConstructor,
        Map: mapConstructor,
        Marker: markerConstructor,
        SymbolPath: { CIRCLE: 'circle' },
      },
    } as unknown as typeof google,
    boundsExtend,
    latLngBoundsConstructor,
    listenerRemove,
    mapConstructor,
    mapFitBounds,
    mapPanTo,
    mapSetCenter,
    markerClickHandlers,
    markerAddListener,
    markerConstructor,
    markerSetMap,
  };
}
```

- [ ] **Step 2: Write failing Google map fit and pan tests**

Add these tests near the existing Google map tests:

```tsx
  it('fits Google map bounds around the searched center and visible places', async () => {
    const { boundsExtend, googleMaps, latLngBoundsConstructor, mapFitBounds, mapConstructor } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mapFitBounds).toHaveBeenCalledTimes(1));

    expect(latLngBoundsConstructor).toHaveBeenCalledTimes(1);
    expect(boundsExtend).toHaveBeenCalledWith(center);
    expect(boundsExtend).toHaveBeenCalledWith(samplePlace.location);
    expect(mapFitBounds).toHaveBeenCalledWith(expect.any(Object), 56);
  });

  it('pans Google map to the selected place without recreating the map instance', async () => {
    const { googleMaps, mapConstructor, mapPanTo } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    const { rerender } = render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));

    rerender(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapPanTo).toHaveBeenCalledWith(samplePlace.location));
    expect(mapConstructor).toHaveBeenCalledTimes(1);
  });

  it('selects a Google marker with its place', async () => {
    const { googleMaps, mapConstructor, markerClickHandlers } = createFakeGoogleMaps();
    const onSelectPlace = vi.fn();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={onSelectPlace}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(markerClickHandlers).toHaveLength(1));

    act(() => {
      markerClickHandlers[0]();
    });

    expect(onSelectPlace).toHaveBeenCalledWith(samplePlace);
  });
```

- [ ] **Step 3: Run focused tests and verify they fail**

Run:

```bash
pnpm test:run src/components/MapView.test.tsx
```

Expected: FAIL because `fitBounds` and `panTo` are not called yet.

- [ ] **Step 4: Add a Google map bounds helper**

In `src/components/MapView.tsx`, add this helper below `buildGoogleMarkerIcon`:

```tsx
function fitGoogleMapToPlaces(
  googleMaps: typeof google,
  map: google.maps.Map,
  center: Coordinate,
  places: Place[],
) {
  if (places.length === 0) {
    map.setCenter?.(center);
    return;
  }

  const bounds = new googleMaps.maps.LatLngBounds();
  bounds.extend(center);
  places.forEach((place) => bounds.extend(place.location));
  map.fitBounds(bounds, 56);
}
```

- [ ] **Step 5: Require `LatLngBounds` before using Google map rendering**

In the Google map creation effect, update the API capability guard to:

```tsx
        if (
          !googleMaps.maps?.LatLngBounds ||
          !googleMaps.maps?.Map ||
          !googleMaps.maps?.Marker ||
          !googleMaps.maps?.SymbolPath
        ) {
          setGoogleMapsFailed(true);
          return;
        }
```

- [ ] **Step 6: Add fit-bounds and selected-place pan effects**

In `src/components/MapView.tsx`, add this effect after the map creation effect and before the marker effect:

```tsx
  useEffect(() => {
    const googleMaps = googleApiRef.current;
    const map = googleMapRef.current;

    if (!center || !hasApiKey || googleMapsFailed || !googleMaps || !map) {
      return;
    }

    fitGoogleMapToPlaces(googleMaps, map, center, places);
  }, [center, googleMapReadyVersion, googleMapsFailed, hasApiKey, places]);

  useEffect(() => {
    const map = googleMapRef.current;

    if (!center || !hasApiKey || googleMapsFailed || !map || !selectedPlace) {
      return;
    }

    map.panTo?.(selectedPlace.location);
  }, [center, googleMapsFailed, hasApiKey, selectedPlace]);
```

- [ ] **Step 7: Run focused tests and verify they pass**

Run:

```bash
pnpm test:run src/components/MapView.test.tsx
```

Expected: PASS for all `MapView` tests.

- [ ] **Step 8: Commit Task 3**

Run:

```bash
git add src/components/MapView.tsx src/components/MapView.test.tsx
git commit -m "feat: fit and pan google map selection"
```

## Task 4: Full Verification And Manual QA

**Files:**
- Verify: full repository
- Optionally update: `README.md` only if manual QA steps become inaccurate after implementation

- [ ] **Step 1: Run the full automated test suite**

Run:

```bash
pnpm test:run
```

Expected: PASS.

- [ ] **Step 2: Run TypeScript lint checks**

Run:

```bash
pnpm lint
```

Expected: PASS.

- [ ] **Step 3: Run production build**

Run:

```bash
pnpm build
```

Expected: PASS and Vite writes the production bundle into `dist/`.

- [ ] **Step 4: Start local dev server for QA**

Run:

```bash
pnpm dev
```

Expected: Vite prints a local URL, usually `http://localhost:5173/`. Keep this server running during QA.

- [ ] **Step 5: QA fallback map with no API key**

Open the local URL from Step 4 with no `VITE_GOOGLE_MAPS_API_KEY` configured.

Manual checks:

- Search `Dinh Độc Lập`.
- Confirm the sample-data notice appears.
- Click a result in the list and confirm the detail rail opens inside the map.
- Confirm the rail shows the selected name, distance, address, `Chỉ đường`, and `Mở Maps`.
- Confirm `Chỉ đường` is visually the primary action.
- Click the close button and confirm the rail disappears.
- Click a fallback marker and confirm the rail opens again.
- Switch to a different category tab that excludes the selected place and confirm the rail closes.

- [ ] **Step 6: QA responsive layout**

Use browser viewport widths of 375px and 320px.

Manual checks:

- The rail stays inside the map frame.
- The rail uses the bottom overlay layout on narrow viewports.
- The rail has no horizontal overflow.
- Long address text scrolls inside the rail instead of pushing outside the map.
- The search row and filter tabs remain usable.

- [ ] **Step 7: QA Google Map path when a valid local key is available**

If `.env.local` contains a valid `VITE_GOOGLE_MAPS_API_KEY`, restart the dev server and search `Dinh Độc Lập, Quận 1, TP.HCM`.

Manual checks:

- Google Map renders instead of the illustrative fallback.
- The map fits the searched center and visible markers after search.
- Clicking a Google marker opens the shared rail.
- Clicking a result in the list opens the shared rail.
- Selecting a different place pans the map without a full map reset.

- [ ] **Step 8: Commit verification cleanup if needed**

If QA required code or docs changes, run:

```bash
git add src/components/MapView.tsx src/components/MapView.test.tsx src/App.tsx src/App.test.tsx README.md
git commit -m "fix: polish map detail rail qa"
```

If no cleanup was needed, do not create this commit.

## Implementation Notes

- Do not add autocomplete, geolocation, route previews, saved places, or provider changes.
- Do not use Google Maps `InfoWindow`; the rail must be normal React markup.
- Do not commit `.DS_Store`.
- Keep the existing fallback map and result-list behavior intact.
- Preserve existing accessible names for `Mở Maps`, `Chỉ đường`, and fallback marker selection.
