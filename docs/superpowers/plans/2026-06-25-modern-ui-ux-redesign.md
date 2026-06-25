# Modern UI/UX Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the approved Productive Map Console A2 redesign with a settings icon, quick filters below search, a more modern map/results layout, and preserved search behavior.

**Architecture:** Keep the existing React/Vite app and provider/hook architecture. Add a focused `QuickFilters` component for common category/radius actions, keep detailed settings in `SettingsPanel`, derive visible map/list places in `App`, and extend `MapView` with lightweight chrome for result count/radius. Styling remains centralized in `src/styles.css`.

**Tech Stack:** React, TypeScript, Vite, Vitest, React Testing Library, lucide-react, Google Maps JavaScript API fallback.

---

## File Structure

- Create `src/components/QuickFilters.tsx`: visible category/radius quick-filter controls and summary/refresh hint.
- Create `src/components/QuickFilters.test.tsx`: verifies chip rendering and settings updates.
- Modify `src/App.tsx`: replace settings summary button with a header icon, wire `QuickFilters`, derive filtered visible places, and render result summary.
- Modify `src/App.test.tsx`: cover settings icon behavior, quick filtering, sample fallback, and refresh hint.
- Modify `src/components/MapView.tsx`: add count/radius chrome while preserving existing Google/fallback behavior.
- Modify `src/components/MapView.test.tsx`: cover count/radius chrome.
- Modify `src/styles.css`: implement Productive Map Console A2 visual system, responsive layout, quick chips, settings popover/sheet, result cards, and map frame.
- No provider, domain model, or hook changes are required.

---

### Task 1: Quick Filter Component

**Files:**
- Create: `src/components/QuickFilters.tsx`
- Test: `src/components/QuickFilters.test.tsx`

- [ ] **Step 1: Write failing QuickFilters tests**

Create `src/components/QuickFilters.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AMENITY_ORDER, DEFAULT_SETTINGS, type SearchSettings } from '../domain/amenities';
import { QuickFilters } from './QuickFilters';

function renderQuickFilters(settings: SearchSettings = DEFAULT_SETTINGS) {
  const onChange = vi.fn();
  render(
    <QuickFilters
      settings={settings}
      resultCount={6}
      radiusRefreshNeeded={false}
      onChange={onChange}
    />,
  );
  return onChange;
}

describe('QuickFilters', () => {
  it('renders category chips, radius chips, and summary', () => {
    renderQuickFilters();

    expect(screen.getByText('Filter nhanh')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Siêu thị/chợ' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '5 km' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('5 km · 10/nhóm · 6 điểm')).toBeInTheDocument();
  });

  it('toggles a category while preserving canonical category order', async () => {
    const user = userEvent.setup();
    const onChange = renderQuickFilters();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school', 'market', 'hospital', 'food'],
    });
  });

  it('re-enables every category from the all chip', async () => {
    const user = userEvent.setup();
    const settings = { ...DEFAULT_SETTINGS, enabledCategories: ['market'] as SearchSettings['enabledCategories'] };
    const onChange = renderQuickFilters(settings);

    await user.click(screen.getByRole('button', { name: 'Tất cả' }));

    expect(onChange).toHaveBeenCalledWith({ ...settings, enabledCategories: AMENITY_ORDER });
  });

  it('updates radius from quick radius chips', async () => {
    const user = userEvent.setup();
    const onChange = renderQuickFilters();

    await user.click(screen.getByRole('button', { name: '10 km' }));

    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, radiusKm: 10 });
  });

  it('shows refresh hint when expanded radius needs a new search', () => {
    render(
      <QuickFilters
        settings={{ ...DEFAULT_SETTINGS, radiusKm: 10 }}
        resultCount={6}
        radiusRefreshNeeded
        onChange={() => undefined}
      />,
    );

    expect(screen.getByText('Tìm lại để cập nhật bán kính 10 km.')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run QuickFilters test to verify failure**

Run:

```bash
pnpm test:run src/components/QuickFilters.test.tsx
```

Expected: FAIL because `src/components/QuickFilters.tsx` does not exist.

- [ ] **Step 3: Implement QuickFilters**

Create `src/components/QuickFilters.tsx`:

```tsx
import {
  AMENITY_LABELS,
  AMENITY_ORDER,
  type AmenityCategory,
  type SearchSettings,
} from '../domain/amenities';

type QuickFiltersProps = {
  settings: SearchSettings;
  resultCount: number;
  radiusRefreshNeeded: boolean;
  onChange: (settings: SearchSettings) => void;
};

const QUICK_RADII = [1, 5, 10];

function isAllEnabled(enabledCategories: AmenityCategory[]) {
  return AMENITY_ORDER.every((category) => enabledCategories.includes(category));
}

export function QuickFilters({ settings, resultCount, radiusRefreshNeeded, onChange }: QuickFiltersProps) {
  const allEnabled = isAllEnabled(settings.enabledCategories);

  function updateCategories(enabledCategories: AmenityCategory[]) {
    onChange({
      ...settings,
      enabledCategories: AMENITY_ORDER.filter((category) => enabledCategories.includes(category)),
    });
  }

  function toggleCategory(category: AmenityCategory) {
    const enabledCategories = settings.enabledCategories.includes(category)
      ? settings.enabledCategories.filter((item) => item !== category)
      : [...settings.enabledCategories, category];

    updateCategories(enabledCategories);
  }

  function updateRadius(radiusKm: number) {
    onChange({ ...settings, radiusKm });
  }

  return (
    <section className="quick-filters" aria-label="Filter nhanh">
      <div className="quick-filter-header">
        <span>Filter nhanh</span>
        <strong>
          {settings.radiusKm} km · {settings.maxResultsPerCategory}/nhóm · {resultCount} điểm
        </strong>
      </div>

      <div className="quick-chip-row" aria-label="Nhóm tiện ích">
        <button
          type="button"
          className={`quick-chip quick-chip-all ${allEnabled ? 'is-active' : ''}`}
          aria-pressed={allEnabled}
          onClick={() => updateCategories(AMENITY_ORDER)}
        >
          Tất cả
        </button>
        {AMENITY_ORDER.map((category) => {
          const active = settings.enabledCategories.includes(category);
          return (
            <button
              key={category}
              type="button"
              className={`quick-chip quick-chip-${category} ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => toggleCategory(category)}
            >
              {AMENITY_LABELS[category]}
            </button>
          );
        })}
      </div>

      <div className="quick-radius-row" aria-label="Bán kính nhanh">
        {QUICK_RADII.map((radiusKm) => {
          const active = settings.radiusKm === radiusKm;
          return (
            <button
              key={radiusKm}
              type="button"
              className={`radius-chip ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => updateRadius(radiusKm)}
            >
              {radiusKm} km
            </button>
          );
        })}
      </div>

      {radiusRefreshNeeded ? (
        <p className="filter-refresh-hint">Tìm lại để cập nhật bán kính {settings.radiusKm} km.</p>
      ) : null}
    </section>
  );
}
```

- [ ] **Step 4: Run QuickFilters tests**

Run:

```bash
pnpm test:run src/components/QuickFilters.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Run component tests and commit**

Run:

```bash
pnpm test:run src/components
pnpm lint
```

Expected: PASS.

Commit:

```bash
git add src/components/QuickFilters.tsx src/components/QuickFilters.test.tsx
git commit -m "feat: add quick filter controls"
```

---

### Task 2: App Composition With Settings Icon And Filtered Results

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

- [ ] **Step 1: Replace App tests with A2 behavior tests**

Update `src/App.test.tsx` so it contains these tests in addition to the existing fallback coverage:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

async function renderApp() {
  vi.resetModules();
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '');
  const { default: App } = await import('./App');

  return render(<App />);
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('App', () => {
  it('renders search, settings icon, and quick filters', async () => {
    await renderApp();

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
    expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mở cài đặt' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('region', { name: 'Filter nhanh' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tất cả' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5 km' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens detailed settings from the settings icon', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.click(screen.getByRole('button', { name: 'Mở cài đặt' }));

    expect(screen.getByRole('button', { name: 'Mở cài đặt' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'Cài đặt tìm kiếm' })).toBeInTheDocument();
  });

  it('searches with sample fallback when no Google Maps API key is configured', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(await screen.findByText('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API')).toBeInTheDocument();
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();
    expect(screen.getByText('6 địa điểm trong bán kính 5 km')).toBeInTheDocument();
  });

  it('quick category filters keep result list and map markers in sync', async () => {
    const user = userEvent.setup();
    const { container } = await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Công viên 30/4')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    expect(within(resultsPanel).queryByText('Công viên 30/4')).not.toBeInTheDocument();
    expect(within(resultsPanel).queryByText('Công viên Tao Đàn')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.fallback-place-marker')).toHaveLength(4);
  });

  it('shows a refresh hint when expanding radius beyond submitted results', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    await screen.findByText('Chợ Bến Thành');

    await user.click(screen.getByRole('button', { name: '10 km' }));

    expect(screen.getByText('Tìm lại để cập nhật bán kính 10 km.')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run App tests to verify failure**

Run:

```bash
pnpm test:run src/App.test.tsx
```

Expected: FAIL because `QuickFilters` is not wired into `App`, the settings icon is not named `Mở cài đặt`, and visible filtering is not derived.

- [ ] **Step 3: Implement App derived filtering and settings icon**

Modify `src/App.tsx`:

1. Add imports:

```tsx
import { MapPin, Settings } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { QuickFilters } from './components/QuickFilters';
import { AMENITY_LABELS, DEFAULT_SETTINGS, type Place, type SearchSettings } from './domain/amenities';
import { groupPlacesByCategory } from './domain/placeNormalizer';
```

2. Add these derived values inside `App`, after `searchState`:

```tsx
const visiblePlaces = useMemo(() => {
  const enabledCategories = new Set(searchState.settings.enabledCategories);
  const radiusMeters = searchState.settings.radiusKm * 1000;

  return searchState.places.filter(
    (place) => enabledCategories.has(place.category) && place.distanceMeters <= radiusMeters,
  );
}, [searchState.places, searchState.settings.enabledCategories, searchState.settings.radiusKm]);

const visibleGroupedPlaces = useMemo(() => groupPlacesByCategory(visiblePlaces), [visiblePlaces]);
const visibleSelectedPlace = selectedPlace && visiblePlaces.some((place) => place.id === selectedPlace.id)
  ? selectedPlace
  : null;
const selectedPlaceId = visibleSelectedPlace?.id ?? null;
const hasSubmittedResults = searchState.center !== null && searchState.places.length > 0;
const radiusRefreshNeeded = hasSubmittedResults && searchState.settings.radiusKm > resultSettings.radiusKm;
```

3. Replace the header and current settings summary block with:

```tsx
<header className="app-header">
  <div className="brand-lockup">
    <span className="brand-mark" aria-hidden="true">
      <MapPin size={20} />
    </span>
    <div>
      <h1 id="app-title">Tiện ích quanh địa điểm</h1>
      <p>Tìm nhanh các điểm quan trọng quanh vị trí gợi ý</p>
    </div>
  </div>
  <button
    type="button"
    className="icon-button settings-icon-button"
    aria-label="Mở cài đặt"
    aria-expanded={settingsOpen}
    aria-controls="settings-panel-content"
    onClick={() => setSettingsOpen((isOpen) => !isOpen)}
  >
    <Settings size={18} aria-hidden="true" />
  </button>
</header>
```

4. Render quick filters after `SearchBar`:

```tsx
<QuickFilters
  settings={searchState.settings}
  resultCount={visiblePlaces.length}
  radiusRefreshNeeded={radiusRefreshNeeded}
  onChange={searchState.updateSettings}
/>
```

5. Render detailed settings behind the icon:

```tsx
{settingsOpen ? (
  <div id="settings-panel-content" className="settings-panel-content">
    <SettingsPanel settings={searchState.settings} onChange={searchState.updateSettings} />
  </div>
) : null}
```

6. Replace the old amenity chip list with a result summary strip:

```tsx
<section className="result-summary-strip" aria-label="Tóm tắt kết quả">
  <div>
    <strong>{visiblePlaces.length} địa điểm</strong>
    <span>trong bán kính {searchState.settings.radiusKm} km</span>
  </div>
  {searchState.usedFallback ? <span className="data-source-pill">Dữ liệu mẫu</span> : null}
</section>
```

7. Pass filtered data to map and results:

```tsx
<MapView
  apiKey={googleMapsApiKey}
  center={searchState.center}
  places={visiblePlaces}
  radiusKm={searchState.settings.radiusKm}
  selectedPlaceId={selectedPlaceId}
  onSelectPlace={handleSelectPlace}
/>
```

```tsx
<ResultsPanel
  groupedPlaces={visibleGroupedPlaces}
  enabledCategories={searchState.settings.enabledCategories}
  selectedPlaceId={selectedPlaceId}
  onSelectPlace={handleSelectPlace}
/>
```

- [ ] **Step 4: Run App tests**

Run:

```bash
pnpm test:run src/App.test.tsx
```

Expected: PASS after `MapView` accepts `radiusKm` in Task 3, or FAIL with a TypeScript/runtime prop issue if Task 3 has not been completed. If Task 3 is pending, run this again after Task 3.

- [ ] **Step 5: Commit**

After Task 3 is also green, commit App integration with:

```bash
git add src/App.tsx src/App.test.tsx
git commit -m "feat: wire quick filters into app shell"
```

---

### Task 3: Map Chrome For Count And Radius

**Files:**
- Modify: `src/components/MapView.tsx`
- Modify: `src/components/MapView.test.tsx`

- [ ] **Step 1: Update MapView tests for radius/count chrome**

Modify all `MapView` renders in `src/components/MapView.test.tsx` to pass `radiusKm={5}`.

Add this test:

```tsx
it('shows fallback map count and radius chrome', () => {
  render(
    <MapView
      apiKey=""
      center={center}
      places={[samplePlace]}
      radiusKm={5}
      selectedPlaceId={null}
      onSelectPlace={() => undefined}
    />,
  );

  expect(screen.getByText('1 điểm')).toBeInTheDocument();
  expect(screen.getByText('5 km')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run MapView tests to verify failure**

Run:

```bash
pnpm test:run src/components/MapView.test.tsx
```

Expected: FAIL because `radiusKm` is not in `MapViewProps` and count/radius chrome is not rendered.

- [ ] **Step 3: Implement MapView chrome**

In `src/components/MapView.tsx`, update props:

```tsx
type MapViewProps = {
  apiKey: string;
  center: Coordinate | null;
  places: Place[];
  radiusKm: number;
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
};
```

Update component signature:

```tsx
export function MapView({ apiKey, center, places, radiusKm, selectedPlaceId, onSelectPlace }: MapViewProps) {
```

Add helper:

```tsx
function formatPointCount(count: number) {
  return `${count} điểm`;
}
```

In fallback map render, replace the single label paragraph with:

```tsx
<div className="map-toolbar">
  <p style={fallbackLabelStyle}>Bản đồ minh hoạ</p>
  <div className="map-pills" aria-label="Tóm tắt bản đồ">
    <span>{formatPointCount(places.length)}</span>
    <span>{radiusKm} km</span>
  </div>
</div>
```

For the Google map branch, wrap the map div in a section with a toolbar:

```tsx
if (hasApiKey && !googleMapsFailed) {
  return (
    <section aria-label="Bản đồ khu vực" className="map-view map-view-google" style={mapCanvasStyle}>
      <div ref={mapRef} className="google-map-canvas" />
      <div className="map-toolbar">
        <p style={fallbackLabelStyle}>Google Map</p>
        <div className="map-pills" aria-label="Tóm tắt bản đồ">
          <span>{formatPointCount(places.length)}</span>
          <span>{radiusKm} km</span>
        </div>
      </div>
    </section>
  );
}
```

Move the `ref={mapRef}` from the section to `.google-map-canvas` so Google can render inside the canvas while the overlay remains code-native.

- [ ] **Step 4: Run MapView tests**

Run:

```bash
pnpm test:run src/components/MapView.test.tsx
pnpm test:run src/App.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/MapView.tsx src/components/MapView.test.tsx src/App.tsx src/App.test.tsx
git commit -m "feat: add map summary chrome"
```

---

### Task 4: Result List Modernization

**Files:**
- Modify: `src/components/ResultsPanel.tsx`
- Modify: `src/components/ResultsPanel.test.tsx`

- [ ] **Step 1: Add test for compact result card semantics**

Add to `src/components/ResultsPanel.test.tsx`:

```tsx
it('keeps selected result accessible while using modern card anatomy', () => {
  render(
    <ResultsPanel
      groupedPlaces={groupPlacesByCategory([place])}
      enabledCategories={['food']}
      selectedPlaceId={place.id}
      onSelectPlace={() => undefined}
    />,
  );

  const card = screen.getByRole('article');
  expect(card).toHaveClass('is-selected');
  expect(within(card).getByText('Nhà hàng, quán ăn')).toHaveClass('result-category-label');
  expect(within(card).getByRole('button', { name: 'Chọn Nhà hàng Ngon' })).toHaveAttribute('aria-pressed', 'true');
});
```

- [ ] **Step 2: Run ResultsPanel tests**

Run:

```bash
pnpm test:run src/components/ResultsPanel.test.tsx
```

Expected: PASS if current semantics already support this; this task is mostly style-oriented.

- [ ] **Step 3: Add optional result metadata hooks without changing behavior**

If styling needs stronger hooks, update `src/components/ResultsPanel.tsx` article header to:

```tsx
<div className="result-card-main">
  <div className="result-card-heading-row">
    <span className="result-category-label">{AMENITY_LABELS[place.category]}</span>
    <strong className="result-distance">{formatDistance(place.distanceMeters)}</strong>
  </div>
  <h3>
    <button
      type="button"
      className="result-card-select"
      aria-label={`Chọn ${place.name}`}
      aria-pressed={selectedPlaceId === place.id}
      onClick={() => onSelectPlace(place)}
    >
      {place.name}
    </button>
  </h3>
  <p>{place.address}</p>
</div>
```

Remove the old separate `<strong>{formatDistance(place.distanceMeters)}</strong>` from below the address if the new `result-distance` strong is added.

- [ ] **Step 4: Run ResultsPanel and component tests**

Run:

```bash
pnpm test:run src/components/ResultsPanel.test.tsx
pnpm test:run src/components
pnpm lint
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ResultsPanel.tsx src/components/ResultsPanel.test.tsx
git commit -m "feat: modernize result card structure"
```

---

### Task 5: Productive Map Console Styling

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Replace CSS with A2 visual system**

Update `src/styles.css` around existing selectors to implement:

```css
:root {
  color: #172033;
  background: #edf3f6;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(360px, 420px) minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas:
    "controls map"
    "results map";
  gap: 18px;
  padding: 18px;
  background: #edf3f6;
}

.brand-lockup {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-mark,
.icon-button {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.brand-mark {
  background: #0f766e;
  color: #ffffff;
  box-shadow: 0 14px 24px rgba(15, 118, 110, 0.18);
}

.icon-button {
  border: 1px solid #ccd9e5;
  background: #ffffff;
  color: #0f766e;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.06);
}

.app-header p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 12px;
  line-height: 1.35;
}

.quick-filters {
  display: grid;
  gap: 9px;
}

.quick-filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: #64748b;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.quick-filter-header strong {
  color: #0f766e;
  letter-spacing: 0;
  text-transform: none;
  white-space: nowrap;
}

.quick-chip-row,
.quick-radius-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-chip,
.radius-chip {
  border: 1px solid #ccd9e5;
  border-radius: 999px;
  padding: 8px 11px;
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 850;
  cursor: pointer;
}

.quick-chip.is-active,
.radius-chip.is-active {
  border-color: #0f766e;
  background: #0f766e;
  color: #ffffff;
  box-shadow: 0 8px 16px rgba(15, 118, 110, 0.18);
}

.quick-chip-school.is-active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.quick-chip-market.is-active {
  border-color: #16a34a;
  background: #ecfdf5;
  color: #15803d;
}

.quick-chip-hospital.is-active {
  border-color: #dc2626;
  background: #fef2f2;
  color: #b91c1c;
}

.quick-chip-park.is-active {
  border-color: #d97706;
  background: #fff7ed;
  color: #c2410c;
}

.quick-chip-food.is-active {
  border-color: #7c3aed;
  background: #f5f3ff;
  color: #6d28d9;
}

.filter-refresh-hint {
  margin: 0;
  border: 1px solid #f1c84b;
  border-radius: 10px;
  padding: 8px 10px;
  background: #fff8db;
  color: #6b4e00;
  font-size: 12px;
  font-weight: 800;
}

.settings-panel-content {
  position: absolute;
  z-index: 20;
  top: 64px;
  left: 18px;
  right: 18px;
  border: 1px solid #d7e2ec;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.18);
}

.result-summary-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #ccd9e5;
  border-radius: 14px;
  padding: 12px 14px;
  background: #ffffff;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
}

.result-summary-strip div {
  display: grid;
  gap: 2px;
}

.result-summary-strip strong {
  color: #172033;
  font-size: 15px;
}

.result-summary-strip span {
  color: #64748b;
  font-size: 12px;
}

.data-source-pill {
  border-radius: 999px;
  padding: 7px 9px;
  background: #e8f5f2;
  color: #0f766e !important;
  font-weight: 900;
}
```

Then update existing result/map/mobile selectors to match the A2 mock:

```css
.map-column {
  grid-area: map;
  position: sticky;
  top: 18px;
  height: calc(100vh - 36px);
  min-height: 520px;
}

.map-view {
  min-height: 100%;
  border-radius: 22px !important;
  border-color: #cbd8e4 !important;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12);
}

.google-map-canvas {
  width: 100%;
  height: 100%;
}

.map-toolbar {
  position: absolute;
  top: 16px;
  left: 16px;
  right: 16px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  pointer-events: none;
}

.map-toolbar p,
.map-pills span {
  pointer-events: auto;
}

.map-pills {
  display: flex;
  gap: 8px;
}

.map-pills span {
  border-radius: 999px;
  padding: 8px 10px;
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 900;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.1);
}

.result-card {
  border-radius: 14px;
  padding: 12px;
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.06);
}

.result-card-heading-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.result-distance {
  color: #0f766e;
  font-size: 13px;
  white-space: nowrap;
}

@media (max-width: 860px) {
  .app-shell {
    display: flex;
    flex-direction: column;
    padding: 12px;
  }

  .map-column {
    position: static;
    height: auto;
    min-height: 430px;
    order: 2;
  }

  .results-column {
    order: 3;
  }

  .settings-panel-content {
    position: static;
    margin-top: 0;
  }
}

@media (max-width: 360px) {
  .app-shell {
    padding: 10px;
  }

  .primary-button {
    min-width: 68px;
    padding: 0 14px;
  }

  .quick-filter-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }
}
```

Keep existing base resets, `.sr-only`, focus styles, input/button states, and category toggle styles unless they conflict with the A2 rules above.

- [ ] **Step 2: Run automated verification**

Run:

```bash
pnpm test:run
pnpm lint
pnpm build
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/styles.css
git commit -m "style: apply productive map console design"
```

---

### Task 6: Browser QA And Final Polish

**Files:**
- No planned file changes for the happy path.
- If QA finds a behavioral failure, first add a regression test in the closest existing test file, then modify the owned source file that caused the failure.
- If QA finds a purely visual responsive failure, modify `src/styles.css` and rerun browser QA at the failing viewport.

- [ ] **Step 1: Start local dev server**

Run:

```bash
pnpm dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL such as `http://localhost:5173/`. If the port is busy, use the printed alternate port.

- [ ] **Step 2: Desktop browser QA**

In the browser:

1. Open the Vite URL.
2. Confirm title, search row, settings icon, quick filters, result summary, map, and results all render in the first viewport.
3. Search `Dinh Độc Lập, Quận 1, TP.HCM`.
4. Confirm sample-data notice appears without API key.
5. Confirm `Chợ Bến Thành` appears.
6. Confirm map label, count pill, and radius pill appear.
7. Click the `Công viên` quick chip and confirm park results and park map markers disappear together.
8. Click `10 km` and confirm the refresh hint appears.
9. Click settings icon and confirm detailed settings opens without pushing the map out of position.

- [ ] **Step 3: Mobile browser QA**

Use browser viewport checks at 375px and 320px width:

1. Confirm no horizontal overflow.
2. Confirm search input and `Tìm` button remain on one row.
3. Confirm quick chips wrap cleanly.
4. Confirm map appears before results.
5. Confirm settings panel fits without blocking the search row permanently.

- [ ] **Step 4: Fix QA findings with tests first**

For a quick-filtered map/list sync regression, add this exact test to `src/App.test.tsx` before implementation:

```tsx
it('keeps quick-filtered map markers aligned with visible results', async () => {
  const user = userEvent.setup();
  const { container } = await renderApp();

  await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
  await user.click(screen.getByRole('button', { name: 'Tìm' }));
  await screen.findByText('Công viên 30/4');

  await user.click(screen.getByRole('button', { name: 'Công viên' }));

  expect(screen.queryByText('Công viên 30/4')).not.toBeInTheDocument();
  expect(container.querySelectorAll('.fallback-place-marker')).toHaveLength(4);
});
```

Run the new/updated test, verify it fails, implement the fix, then rerun it until it passes.

- [ ] **Step 5: Final verification**

Run:

```bash
pnpm test:run
pnpm lint
pnpm build
git status --short
```

Expected:

- All tests pass.
- TypeScript reports no errors.
- Production build succeeds.
- `git status --short` shows only intentional changes before final commit, then clean after final commit.

- [ ] **Step 6: Final commit**

If Task 6 required QA fixes, commit them:

```bash
git add src
git commit -m "fix: polish modern UI QA issues"
```

Skip this commit step when `git status --short` is clean after final verification.

---

## Final Verification

- [ ] Run `pnpm test:run`.
- [ ] Run `pnpm lint`.
- [ ] Run `pnpm build`.
- [ ] Run browser QA for desktop, 375px mobile, and 320px mobile.
- [ ] Run `git status --short`.

## Spec Coverage Self-Review

- Settings behind icon: Task 2 and Task 5.
- Quick category/radius filters below search: Task 1, Task 2, and Task 5.
- Filtered results and map marker sync: Task 2 and Task 6.
- Expanded radius refresh hint: Task 1, Task 2, and Task 6.
- Map count/radius chrome: Task 3 and Task 5.
- Modern result cards: Task 4 and Task 5.
- Desktop map-dominant layout: Task 5 and Task 6.
- Mobile stacking and 320px search row: Task 5 and Task 6.
- Existing fallback/search/directions behavior: Task 2, Task 4, Task 6 final verification.
