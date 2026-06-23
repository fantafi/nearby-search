# Nearby Amenities Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vietnamese React web app that searches nearby amenities from an entered address, shows map/list results, supports settings, and falls back to sample data without a Google API key.

**Architecture:** The app is a Vite React client with pure domain utilities, provider implementations behind a shared `PlaceProvider` interface, and a `useNearbySearch` hook that coordinates settings, loading, errors, fallback state, and normalized results. UI components stay focused: search, settings, results, and map rendering.

**Tech Stack:** React, TypeScript, Vite, Vitest, React Testing Library, Google Maps JavaScript API, lucide-react.

---

## File Structure

- `package.json`: scripts and dependencies.
- `index.html`: Vite HTML entry.
- `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`: TypeScript and Vite configuration.
- `src/main.tsx`: React entrypoint.
- `src/App.tsx`: App composition and high-level state wiring.
- `src/styles.css`: Responsive layout and visual styling.
- `src/test/setup.ts`: test environment setup.
- `src/domain/amenities.ts`: amenity categories, labels, colors, default settings, shared models.
- `src/domain/geo.ts`: distance and formatting utilities.
- `src/domain/placeNormalizer.ts`: normalize, filter, group, sort, and link-building functions.
- `src/providers/placeProvider.ts`: provider interface and provider error type.
- `src/providers/sampleData.ts`: curated Vietnam sample places.
- `src/providers/sampleProvider.ts`: sample provider implementation.
- `src/providers/googleMapsLoader.ts`: Google Maps script loader.
- `src/providers/googlePlaceProvider.ts`: Google provider implementation.
- `src/hooks/useNearbySearch.ts`: search orchestration hook.
- `src/components/SearchBar.tsx`: address input and search button.
- `src/components/SettingsPanel.tsx`: settings popover/panel.
- `src/components/ResultsPanel.tsx`: grouped result list and cards.
- `src/components/MapView.tsx`: Google map when available, styled fallback map when not.
- `src/**/*.test.ts(x)`: focused tests near the code they cover.
- `.env.example`: API key example.
- `README.md`: setup, API key, scripts, and manual QA notes.

---

### Task 1: Project Tooling And Smoke Test

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/test/setup.ts`
- Test: `src/App.test.tsx`

- [ ] **Step 1: Write the failing smoke test**

Create `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the Vietnamese app title', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Create project configuration and minimal app**

Create `package.json`:

```json
{
  "name": "nearby-amenities-search",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest",
    "test:run": "vitest --run",
    "lint": "tsc -b --noEmit"
  },
  "dependencies": {
    "@googlemaps/js-api-loader": "^1.16.8",
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/google.maps": "^3.58.1",
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^25.0.1",
    "typescript": "^5.7.2",
    "vite": "^6.0.7",
    "vitest": "^2.1.8"
  }
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tiện ích quanh địa điểm</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

Create `vite.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
```

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

Create `src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Create `src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <h1>Tiện ích quanh địa điểm</h1>
      <p>Nhập địa chỉ để tìm trường học, chợ, bệnh viện, công viên và quán ăn gần đó.</p>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  color: #0f172a;
  background: #eef2f6;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
select {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  padding: 24px;
}
```

- [ ] **Step 3: Install dependencies**

Run: `pnpm install`

Expected: dependencies install and `pnpm-lock.yaml` is created.

- [ ] **Step 4: Run smoke test**

Run: `pnpm test:run src/App.test.tsx`

Expected: PASS for `renders the Vietnamese app title`.

- [ ] **Step 5: Run type check**

Run: `pnpm lint`

Expected: no TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml index.html tsconfig.json tsconfig.node.json vite.config.ts src
git commit -m "chore: scaffold React Vite app"
```

---

### Task 2: Domain Models And Normalization

**Files:**
- Create: `src/domain/amenities.ts`
- Create: `src/domain/geo.ts`
- Create: `src/domain/placeNormalizer.ts`
- Test: `src/domain/geo.test.ts`
- Test: `src/domain/placeNormalizer.test.ts`

- [ ] **Step 1: Write distance utility tests**

Create `src/domain/geo.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { calculateDistanceMeters, formatDistance } from './geo';

describe('geo utilities', () => {
  it('calculates distance between two Ho Chi Minh City coordinates', () => {
    const distance = calculateDistanceMeters(
      { lat: 10.776889, lng: 106.700806 },
      { lat: 10.762622, lng: 106.660172 },
    );

    expect(distance).toBeGreaterThan(4600);
    expect(distance).toBeLessThan(4800);
  });

  it('formats meters below one kilometer', () => {
    expect(formatDistance(850)).toBe('850 m');
  });

  it('formats kilometers from one kilometer upward', () => {
    expect(formatDistance(1450)).toBe('1.5 km');
  });
});
```

- [ ] **Step 2: Write normalizer tests**

Create `src/domain/placeNormalizer.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './amenities';
import { buildDirectionsUrl, buildMapsUrl, groupPlacesByCategory, normalizePlaces } from './placeNormalizer';

const center = { lat: 10.776889, lng: 106.700806 };

describe('placeNormalizer', () => {
  it('normalizes, filters by enabled category, radius, and result limit', () => {
    const places = normalizePlaces(
      [
        {
          id: 'school-1',
          name: 'Trường A',
          category: 'school',
          address: '1 Nguyễn Huệ',
          location: { lat: 10.777, lng: 106.701 },
          source: 'sample',
        },
        {
          id: 'park-1',
          name: 'Công viên xa',
          category: 'park',
          address: 'Xa trung tâm',
          location: { lat: 10.9, lng: 106.9 },
          source: 'sample',
        },
        {
          id: 'food-1',
          name: 'Quán ăn',
          category: 'food',
          address: '2 Lê Lợi',
          location: { lat: 10.778, lng: 106.702 },
          source: 'sample',
        },
      ],
      center,
      {
        ...DEFAULT_SETTINGS,
        radiusKm: 5,
        maxResultsPerCategory: 1,
        enabledCategories: ['school', 'food'],
      },
    );

    expect(places.map((place) => place.id)).toEqual(['school-1', 'food-1']);
    expect(places[0].distanceMeters).toBeLessThan(places[1].distanceMeters);
  });

  it('groups places by category', () => {
    const places = normalizePlaces(
      [
        {
          id: 'school-1',
          name: 'Trường A',
          category: 'school',
          address: '1 Nguyễn Huệ',
          location: { lat: 10.777, lng: 106.701 },
          source: 'sample',
        },
      ],
      center,
      DEFAULT_SETTINGS,
    );

    const grouped = groupPlacesByCategory(places);

    expect(grouped.school).toHaveLength(1);
    expect(grouped.market).toHaveLength(0);
  });

  it('builds Google Maps and directions URLs', () => {
    expect(buildMapsUrl({ lat: 10.777, lng: 106.701 }, 'Trường A')).toContain(
      'https://www.google.com/maps/search/',
    );
    expect(buildDirectionsUrl(center, { lat: 10.777, lng: 106.701 })).toContain(
      'https://www.google.com/maps/dir/',
    );
  });
});
```

- [ ] **Step 3: Run tests to verify failure**

Run: `pnpm test:run src/domain/geo.test.ts src/domain/placeNormalizer.test.ts`

Expected: FAIL because `geo.ts`, `amenities.ts`, and `placeNormalizer.ts` do not exist.

- [ ] **Step 4: Implement domain models and utilities**

Create `src/domain/amenities.ts`:

```ts
export type AmenityCategory = 'school' | 'market' | 'hospital' | 'park' | 'food';

export type Coordinate = {
  lat: number;
  lng: number;
};

export type SearchSettings = {
  radiusKm: number;
  maxResultsPerCategory: number;
  enabledCategories: AmenityCategory[];
};

export type RawPlace = {
  id: string;
  name: string;
  category: AmenityCategory;
  address: string;
  location: Coordinate;
  source: 'google' | 'sample';
};

export type Place = RawPlace & {
  distanceMeters: number;
  mapsUrl: string;
  directionsUrl: string;
};

export const AMENITY_ORDER: AmenityCategory[] = ['school', 'market', 'hospital', 'park', 'food'];

export const AMENITY_LABELS: Record<AmenityCategory, string> = {
  school: 'Trường học',
  market: 'Siêu thị/chợ',
  hospital: 'Bệnh viện',
  park: 'Công viên',
  food: 'Nhà hàng, quán ăn',
};

export const AMENITY_COLORS: Record<AmenityCategory, string> = {
  school: '#2563eb',
  market: '#16a34a',
  hospital: '#dc2626',
  park: '#d97706',
  food: '#7c3aed',
};

export const DEFAULT_SETTINGS: SearchSettings = {
  radiusKm: 5,
  maxResultsPerCategory: 10,
  enabledCategories: AMENITY_ORDER,
};
```

Create `src/domain/geo.ts`:

```ts
import type { Coordinate } from './amenities';

const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

export function calculateDistanceMeters(from: Coordinate, to: Coordinate) {
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);
  const deltaLat = toRadians(to.lat - from.lat);
  const deltaLng = toRadians(to.lng - from.lng);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(EARTH_RADIUS_METERS * c);
}

export function formatDistance(distanceMeters: number) {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`;
}
```

Create `src/domain/placeNormalizer.ts`:

```ts
import { AMENITY_ORDER, type AmenityCategory, type Coordinate, type Place, type RawPlace, type SearchSettings } from './amenities';
import { calculateDistanceMeters } from './geo';

export type PlacesByCategory = Record<AmenityCategory, Place[]>;

export function buildMapsUrl(location: Coordinate, name: string) {
  const query = encodeURIComponent(`${name} ${location.lat},${location.lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildDirectionsUrl(origin: Coordinate, destination: Coordinate) {
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}`;
}

export function normalizePlaces(rawPlaces: RawPlace[], center: Coordinate, settings: SearchSettings): Place[] {
  const radiusMeters = settings.radiusKm * 1000;
  const enabled = new Set(settings.enabledCategories);
  const counts = new Map<AmenityCategory, number>();

  return rawPlaces
    .filter((place) => enabled.has(place.category))
    .map((place) => ({
      ...place,
      distanceMeters: calculateDistanceMeters(center, place.location),
      mapsUrl: buildMapsUrl(place.location, place.name),
      directionsUrl: buildDirectionsUrl(center, place.location),
    }))
    .filter((place) => place.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .filter((place) => {
      const currentCount = counts.get(place.category) ?? 0;
      if (currentCount >= settings.maxResultsPerCategory) {
        return false;
      }
      counts.set(place.category, currentCount + 1);
      return true;
    });
}

export function groupPlacesByCategory(places: Place[]): PlacesByCategory {
  return AMENITY_ORDER.reduce<PlacesByCategory>((groups, category) => {
    groups[category] = places.filter((place) => place.category === category);
    return groups;
  }, {} as PlacesByCategory);
}
```

- [ ] **Step 5: Run domain tests**

Run: `pnpm test:run src/domain/geo.test.ts src/domain/placeNormalizer.test.ts`

Expected: PASS.

- [ ] **Step 6: Run type check**

Run: `pnpm lint`

Expected: no TypeScript errors.

- [ ] **Step 7: Commit**

```bash
git add src/domain
git commit -m "feat: add amenity domain utilities"
```

---

### Task 3: Sample Provider

**Files:**
- Create: `src/providers/placeProvider.ts`
- Create: `src/providers/sampleData.ts`
- Create: `src/providers/sampleProvider.ts`
- Test: `src/providers/sampleProvider.test.ts`

- [ ] **Step 1: Write sample provider tests**

Create `src/providers/sampleProvider.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { SamplePlaceProvider } from './sampleProvider';

describe('SamplePlaceProvider', () => {
  it('returns normalized sample results and fallback metadata', async () => {
    const provider = new SamplePlaceProvider();

    const result = await provider.search('Dinh Độc Lập, Quận 1', DEFAULT_SETTINGS);

    expect(result.center).toEqual({ lat: 10.776889, lng: 106.700806 });
    expect(result.places.length).toBeGreaterThan(0);
    expect(result.usedFallback).toBe(true);
    expect(result.message).toBe('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API');
  });

  it('respects enabled categories and per-category limits', async () => {
    const provider = new SamplePlaceProvider();

    const result = await provider.search('Quận 1', {
      radiusKm: 5,
      maxResultsPerCategory: 1,
      enabledCategories: ['park'],
    });

    expect(result.places).toHaveLength(1);
    expect(result.places[0].category).toBe('park');
  });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `pnpm test:run src/providers/sampleProvider.test.ts`

Expected: FAIL because provider files do not exist.

- [ ] **Step 3: Implement provider contract and sample provider**

Create `src/providers/placeProvider.ts`:

```ts
import type { Coordinate, Place, SearchSettings } from '../domain/amenities';

export type PlaceSearchResult = {
  center: Coordinate;
  places: Place[];
  usedFallback: boolean;
  message?: string;
};

export interface PlaceProvider {
  search(address: string, settings: SearchSettings): Promise<PlaceSearchResult>;
}

export class PlaceProviderError extends Error {
  constructor(
    message: string,
    public readonly reason: 'missing-key' | 'geocode-failed' | 'quota' | 'permission' | 'network',
  ) {
    super(message);
    this.name = 'PlaceProviderError';
  }
}
```

Create `src/providers/sampleData.ts`:

```ts
import type { RawPlace } from '../domain/amenities';

export const SAMPLE_CENTER = { lat: 10.776889, lng: 106.700806 };

export const SAMPLE_PLACES: RawPlace[] = [
  {
    id: 'sample-school-1',
    name: 'Trường THPT Trưng Vương',
    category: 'school',
    address: '3A Nguyễn Bỉnh Khiêm, Quận 1, TP.HCM',
    location: { lat: 10.784079, lng: 106.702521 },
    source: 'sample',
  },
  {
    id: 'sample-market-1',
    name: 'Chợ Bến Thành',
    category: 'market',
    address: 'Lê Lợi, Phường Bến Thành, Quận 1, TP.HCM',
    location: { lat: 10.772549, lng: 106.698301 },
    source: 'sample',
  },
  {
    id: 'sample-hospital-1',
    name: 'Bệnh viện Nhi Đồng 2',
    category: 'hospital',
    address: '14 Lý Tự Trọng, Quận 1, TP.HCM',
    location: { lat: 10.782988, lng: 106.704197 },
    source: 'sample',
  },
  {
    id: 'sample-park-1',
    name: 'Công viên 30/4',
    category: 'park',
    address: 'Lê Duẩn, Phường Bến Nghé, Quận 1, TP.HCM',
    location: { lat: 10.779783, lng: 106.699018 },
    source: 'sample',
  },
  {
    id: 'sample-food-1',
    name: 'Nhà hàng Ngon',
    category: 'food',
    address: '160 Pasteur, Phường Bến Nghé, Quận 1, TP.HCM',
    location: { lat: 10.777295, lng: 106.695963 },
    source: 'sample',
  },
  {
    id: 'sample-park-2',
    name: 'Công viên Tao Đàn',
    category: 'park',
    address: 'Trương Định, Quận 1, TP.HCM',
    location: { lat: 10.772671, lng: 106.693143 },
    source: 'sample',
  },
];
```

Create `src/providers/sampleProvider.ts`:

```ts
import { normalizePlaces } from '../domain/placeNormalizer';
import type { SearchSettings } from '../domain/amenities';
import { SAMPLE_CENTER, SAMPLE_PLACES } from './sampleData';
import type { PlaceProvider, PlaceSearchResult } from './placeProvider';

export class SamplePlaceProvider implements PlaceProvider {
  async search(_address: string, settings: SearchSettings): Promise<PlaceSearchResult> {
    return {
      center: SAMPLE_CENTER,
      places: normalizePlaces(SAMPLE_PLACES, SAMPLE_CENTER, settings),
      usedFallback: true,
      message: 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API',
    };
  }
}
```

- [ ] **Step 4: Run sample provider tests**

Run: `pnpm test:run src/providers/sampleProvider.test.ts`

Expected: PASS.

- [ ] **Step 5: Run domain and provider tests**

Run: `pnpm test:run src/domain src/providers/sampleProvider.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/providers src/domain
git commit -m "feat: add sample amenity provider"
```

---

### Task 4: Google Maps Provider

**Files:**
- Create: `src/providers/googleMapsLoader.ts`
- Create: `src/providers/googlePlaceProvider.ts`
- Test: `src/providers/googlePlaceProvider.test.ts`

- [ ] **Step 1: Write Google provider tests**

Create `src/providers/googlePlaceProvider.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { GooglePlaceProvider } from './googlePlaceProvider';
import { PlaceProviderError } from './placeProvider';

const { loadGoogleMapsMock } = vi.hoisted(() => ({
  loadGoogleMapsMock: vi.fn(),
}));

vi.mock('./googleMapsLoader', () => ({
  loadGoogleMaps: (...args: unknown[]) => loadGoogleMapsMock(...args),
}));

describe('GooglePlaceProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws a missing-key error when no API key exists', async () => {
    const provider = new GooglePlaceProvider('');

    await expect(provider.search('Quận 1', DEFAULT_SETTINGS)).rejects.toMatchObject({
      reason: 'missing-key',
    });
  });

  it('normalizes geocoding and nearby search results', async () => {
    const geocode = vi.fn((_request, callback) => {
      callback(
        [
          {
            geometry: {
              location: {
                lat: () => 10.776889,
                lng: () => 106.700806,
              },
            },
          },
        ],
        'OK',
      );
    });
    const nearbySearch = vi.fn((_request, callback) => {
      callback(
        [
          {
            place_id: 'google-school-1',
            name: 'Trường Google',
            vicinity: '1 Nguyễn Huệ',
            geometry: {
              location: {
                lat: () => 10.777,
                lng: () => 106.701,
              },
            },
          },
        ],
        'OK',
      );
    });

    loadGoogleMapsMock.mockResolvedValue({
      maps: {
        Geocoder: vi.fn(() => ({ geocode })),
        places: {
          PlacesService: vi.fn(() => ({ nearbySearch })),
          PlacesServiceStatus: {
            OK: 'OK',
            ZERO_RESULTS: 'ZERO_RESULTS',
          },
        },
      },
    });

    const provider = new GooglePlaceProvider('key');
    const result = await provider.search('Quận 1', {
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school'],
    });

    expect(result.usedFallback).toBe(false);
    expect(result.center).toEqual({ lat: 10.776889, lng: 106.700806 });
    expect(result.places[0]).toMatchObject({
      id: 'google-school-1',
      name: 'Trường Google',
      category: 'school',
      source: 'google',
    });
  });

  it('throws geocode-failed when Google cannot resolve the address', async () => {
    loadGoogleMapsMock.mockResolvedValue({
      maps: {
        Geocoder: vi.fn(() => ({
          geocode: vi.fn((_request, callback) => callback([], 'ZERO_RESULTS')),
        })),
        places: {
          PlacesService: vi.fn(),
          PlacesServiceStatus: {
            OK: 'OK',
            ZERO_RESULTS: 'ZERO_RESULTS',
          },
        },
      },
    });

    const provider = new GooglePlaceProvider('key');

    await expect(provider.search('unknown', DEFAULT_SETTINGS)).rejects.toBeInstanceOf(PlaceProviderError);
    await expect(provider.search('unknown', DEFAULT_SETTINGS)).rejects.toMatchObject({
      reason: 'geocode-failed',
    });
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test:run src/providers/googlePlaceProvider.test.ts`

Expected: FAIL because Google provider files do not exist.

- [ ] **Step 3: Implement Google Maps loader**

Create `src/providers/googleMapsLoader.ts`:

```ts
import { Loader } from '@googlemaps/js-api-loader';

export async function loadGoogleMaps(apiKey: string) {
  const loader = new Loader({
    apiKey,
    version: 'weekly',
    libraries: ['places'],
    language: 'vi',
    region: 'VN',
  });

  return loader.load();
}
```

- [ ] **Step 4: Implement Google provider**

Create `src/providers/googlePlaceProvider.ts`:

```ts
import { AMENITY_ORDER, type AmenityCategory, type Coordinate, type RawPlace, type SearchSettings } from '../domain/amenities';
import { normalizePlaces } from '../domain/placeNormalizer';
import { loadGoogleMaps } from './googleMapsLoader';
import { PlaceProviderError, type PlaceProvider, type PlaceSearchResult } from './placeProvider';

const GOOGLE_TYPES: Record<AmenityCategory, string[]> = {
  school: ['school'],
  market: ['supermarket', 'grocery_or_supermarket'],
  hospital: ['hospital'],
  park: ['park'],
  food: ['restaurant'],
};

function statusToReason(status: string): PlaceProviderError['reason'] {
  if (status === 'OVER_QUERY_LIMIT') {
    return 'quota';
  }
  if (status === 'REQUEST_DENIED') {
    return 'permission';
  }
  return 'network';
}

export class GooglePlaceProvider implements PlaceProvider {
  constructor(private readonly apiKey: string | undefined) {}

  async search(address: string, settings: SearchSettings): Promise<PlaceSearchResult> {
    if (!this.apiKey) {
      throw new PlaceProviderError('Missing Google Maps API key', 'missing-key');
    }

    const google = await loadGoogleMaps(this.apiKey);
    const center = await this.geocodeAddress(google, address);
    const rawPlaces = await this.searchNearby(google, center, settings);

    return {
      center,
      places: normalizePlaces(rawPlaces, center, settings),
      usedFallback: false,
    };
  }

  private geocodeAddress(google: typeof window.google, address: string): Promise<Coordinate> {
    const geocoder = new google.maps.Geocoder();

    return new Promise((resolve, reject) => {
      geocoder.geocode({ address, region: 'VN' }, (results, status) => {
        const location = results?.[0]?.geometry?.location;
        if (status !== 'OK' || !location) {
          reject(new PlaceProviderError('Không xác định được địa chỉ này', 'geocode-failed'));
          return;
        }

        resolve({ lat: location.lat(), lng: location.lng() });
      });
    });
  }

  private async searchNearby(
    google: typeof window.google,
    center: Coordinate,
    settings: SearchSettings,
  ): Promise<RawPlace[]> {
    const service = new google.maps.places.PlacesService(document.createElement('div'));
    const enabled = new Set(settings.enabledCategories);
    const categories = AMENITY_ORDER.filter((category) => enabled.has(category));
    const results = await Promise.all(
      categories.flatMap((category) =>
        GOOGLE_TYPES[category].map((type) => this.nearbySearch(google, service, center, settings.radiusKm, category, type)),
      ),
    );

    return results.flat();
  }

  private nearbySearch(
    google: typeof window.google,
    service: google.maps.places.PlacesService,
    center: Coordinate,
    radiusKm: number,
    category: AmenityCategory,
    type: string,
  ): Promise<RawPlace[]> {
    return new Promise((resolve, reject) => {
      service.nearbySearch(
        {
          location: center,
          radius: radiusKm * 1000,
          type,
        },
        (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            resolve([]);
            return;
          }

          if (status !== google.maps.places.PlacesServiceStatus.OK) {
            reject(new PlaceProviderError(`Google Places error: ${status}`, statusToReason(String(status))));
            return;
          }

          resolve(
            (results ?? [])
              .filter((place) => place.geometry?.location)
              .map((place, index) => ({
                id: place.place_id ?? `${category}-${type}-${index}`,
                name: place.name ?? 'Địa điểm chưa có tên',
                category,
                address: place.vicinity ?? place.formatted_address ?? 'Chưa có địa chỉ',
                location: {
                  lat: place.geometry!.location!.lat(),
                  lng: place.geometry!.location!.lng(),
                },
                source: 'google' as const,
              })),
          );
        },
      );
    });
  }
}
```

- [ ] **Step 5: Run Google provider tests**

Run: `pnpm test:run src/providers/googlePlaceProvider.test.ts`

Expected: PASS.

- [ ] **Step 6: Run provider test suite**

Run: `pnpm test:run src/providers`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/providers package.json pnpm-lock.yaml
git commit -m "feat: add Google Places provider"
```

---

### Task 5: Search Orchestration Hook

**Files:**
- Create: `src/hooks/useNearbySearch.ts`
- Test: `src/hooks/useNearbySearch.test.tsx`

- [ ] **Step 1: Write hook tests**

Create `src/hooks/useNearbySearch.test.tsx`:

```tsx
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Place } from '../domain/amenities';
import { PlaceProviderError, type PlaceProvider } from '../providers/placeProvider';
import { useNearbySearch } from './useNearbySearch';

const center = { lat: 10.776889, lng: 106.700806 };
const place: Place = {
  id: 'sample-park-1',
  name: 'Công viên 30/4',
  category: 'park',
  address: 'Lê Duẩn',
  location: { lat: 10.779783, lng: 106.699018 },
  distanceMeters: 350,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=park',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&origin=10,106&destination=10,106',
  source: 'sample',
};

describe('useNearbySearch', () => {
  it('validates empty address', async () => {
    const googleProvider: PlaceProvider = { search: vi.fn() };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('');
    });

    expect(result.current.error).toBe('Vui lòng nhập địa chỉ.');
    expect(googleProvider.search).not.toHaveBeenCalled();
  });

  it('uses the Google provider first when it succeeds', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockResolvedValue({ center, places: [place], usedFallback: false }),
    };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });

    expect(result.current.center).toEqual(center);
    expect(result.current.places).toEqual([place]);
    expect(result.current.usedFallback).toBe(false);
    expect(sampleProvider.search).not.toHaveBeenCalled();
  });

  it('falls back to sample provider on Google configuration errors', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockRejectedValue(new PlaceProviderError('Missing key', 'missing-key')),
    };
    const sampleProvider: PlaceProvider = {
      search: vi.fn().mockResolvedValue({
        center,
        places: [place],
        usedFallback: true,
        message: 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API',
      }),
    };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });

    expect(result.current.usedFallback).toBe(true);
    expect(result.current.notice).toBe('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API');
  });

  it('updates settings without triggering a search', () => {
    const googleProvider: PlaceProvider = { search: vi.fn() };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    act(() => {
      result.current.updateSettings({ ...DEFAULT_SETTINGS, radiusKm: 3 });
    });

    expect(result.current.settings.radiusKm).toBe(3);
    expect(googleProvider.search).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run hook tests to verify failure**

Run: `pnpm test:run src/hooks/useNearbySearch.test.tsx`

Expected: FAIL because `useNearbySearch.ts` does not exist.

- [ ] **Step 3: Implement hook**

Create `src/hooks/useNearbySearch.ts`:

```ts
import { useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, type Coordinate, type Place, type SearchSettings } from '../domain/amenities';
import { groupPlacesByCategory, type PlacesByCategory } from '../domain/placeNormalizer';
import { PlaceProviderError, type PlaceProvider } from '../providers/placeProvider';

type UseNearbySearchOptions = {
  googleProvider: PlaceProvider;
  sampleProvider: PlaceProvider;
};

export type NearbySearchState = {
  address: string;
  settings: SearchSettings;
  loading: boolean;
  error: string | null;
  notice: string | null;
  center: Coordinate | null;
  places: Place[];
  groupedPlaces: PlacesByCategory;
  usedFallback: boolean;
  setAddress: (address: string) => void;
  updateSettings: (settings: SearchSettings) => void;
  search: (addressOverride?: string) => Promise<void>;
};

const FALLBACK_REASONS = new Set<PlaceProviderError['reason']>(['missing-key', 'quota', 'permission', 'network']);

export function useNearbySearch({ googleProvider, sampleProvider }: UseNearbySearchOptions): NearbySearchState {
  const [address, setAddress] = useState('');
  const [settings, setSettings] = useState<SearchSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [center, setCenter] = useState<Coordinate | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);

  const groupedPlaces = useMemo(() => groupPlacesByCategory(places), [places]);

  async function search(addressOverride?: string) {
    const nextAddress = (addressOverride ?? address).trim();
    setAddress(nextAddress);

    if (!nextAddress) {
      setError('Vui lòng nhập địa chỉ.');
      setNotice(null);
      return;
    }

    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const result = await googleProvider.search(nextAddress, settings);
      setCenter(result.center);
      setPlaces(result.places);
      setUsedFallback(false);
      setNotice(result.message ?? null);
    } catch (unknownError) {
      if (unknownError instanceof PlaceProviderError && unknownError.reason === 'geocode-failed') {
        setError('Không xác định được địa chỉ này');
        setPlaces([]);
        setCenter(null);
        setUsedFallback(false);
        return;
      }

      if (unknownError instanceof PlaceProviderError && FALLBACK_REASONS.has(unknownError.reason)) {
        const fallback = await sampleProvider.search(nextAddress, settings);
        setCenter(fallback.center);
        setPlaces(fallback.places);
        setUsedFallback(true);
        setNotice(fallback.message ?? 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API');
        return;
      }

      setError('Không thể tìm tiện ích lúc này. Vui lòng thử lại.');
      setPlaces([]);
      setCenter(null);
      setUsedFallback(false);
    } finally {
      setLoading(false);
    }
  }

  return {
    address,
    settings,
    loading,
    error,
    notice,
    center,
    places,
    groupedPlaces,
    usedFallback,
    setAddress,
    updateSettings: setSettings,
    search,
  };
}
```

- [ ] **Step 4: Run hook tests**

Run: `pnpm test:run src/hooks/useNearbySearch.test.tsx`

Expected: PASS.

- [ ] **Step 5: Run full test suite**

Run: `pnpm test:run`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/hooks src/providers src/domain
git commit -m "feat: coordinate nearby search state"
```

---

### Task 6: Search, Settings, And Results Components

**Files:**
- Create: `src/components/SearchBar.tsx`
- Create: `src/components/SettingsPanel.tsx`
- Create: `src/components/ResultsPanel.tsx`
- Test: `src/components/SearchBar.test.tsx`
- Test: `src/components/SettingsPanel.test.tsx`
- Test: `src/components/ResultsPanel.test.tsx`

- [ ] **Step 1: Write component tests**

Create `src/components/SearchBar.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

function SearchBarHarness({ onSubmit }: { onSubmit: () => void }) {
  const [address, setAddress] = useState('');

  return (
    <SearchBar
      address={address}
      error={null}
      loading={false}
      onAddressChange={setAddress}
      onSubmit={onSubmit}
    />
  );
}

describe('SearchBar', () => {
  it('submits the entered address', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<SearchBarHarness onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(screen.getByLabelText('Địa chỉ')).toHaveValue('Dinh Độc Lập');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
```

Create `src/components/SettingsPanel.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { SettingsPanel } from './SettingsPanel';

describe('SettingsPanel', () => {
  it('updates radius and category toggles', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<SettingsPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText('Bán kính'), '3');
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, radiusKm: 3 });

    await user.click(screen.getByLabelText('Công viên'));
    expect(onChange).toHaveBeenLastCalledWith({
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school', 'market', 'hospital', 'food'],
    });
  });
});
```

Create `src/components/ResultsPanel.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AMENITY_ORDER, type Place } from '../domain/amenities';
import { groupPlacesByCategory } from '../domain/placeNormalizer';
import { ResultsPanel } from './ResultsPanel';

const place: Place = {
  id: 'sample-food-1',
  name: 'Nhà hàng Ngon',
  category: 'food',
  address: '160 Pasteur',
  location: { lat: 10.777295, lng: 106.695963 },
  distanceMeters: 520,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=food',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&origin=10,106&destination=10,106',
  source: 'sample',
};

describe('ResultsPanel', () => {
  it('renders grouped result cards and action links', () => {
    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([place])}
        enabledCategories={AMENITY_ORDER}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByText('Nhà hàng Ngon')).toBeInTheDocument();
    expect(screen.getByText('520 m')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mở Maps' })).toHaveAttribute('href', place.mapsUrl);
    expect(screen.getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute('href', place.directionsUrl);
  });

  it('renders empty state for an enabled group without places', () => {
    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([])}
        enabledCategories={['park']}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByText('Chưa có kết quả trong bán kính này.')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run component tests to verify failure**

Run: `pnpm test:run src/components`

Expected: FAIL because component files do not exist.

- [ ] **Step 3: Implement SearchBar**

Create `src/components/SearchBar.tsx`:

```tsx
type SearchBarProps = {
  address: string;
  error: string | null;
  loading: boolean;
  onAddressChange: (address: string) => void;
  onSubmit: () => void;
};

export function SearchBar({ address, error, loading, onAddressChange, onSubmit }: SearchBarProps) {
  return (
    <form
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label className="sr-only" htmlFor="address">
        Địa chỉ
      </label>
      <input
        id="address"
        className="address-input"
        value={address}
        onChange={(event) => onAddressChange(event.target.value)}
        placeholder="Nhập địa chỉ"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'address-error' : undefined}
      />
      <button className="primary-button" type="submit" disabled={loading}>
        {loading ? 'Đang tìm' : 'Tìm'}
      </button>
      {error ? (
        <p id="address-error" className="field-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
```

- [ ] **Step 4: Implement SettingsPanel**

Create `src/components/SettingsPanel.tsx`:

```tsx
import { AMENITY_LABELS, AMENITY_ORDER, type SearchSettings } from '../domain/amenities';

type SettingsPanelProps = {
  settings: SearchSettings;
  onChange: (settings: SearchSettings) => void;
};

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  function toggleCategory(category: SearchSettings['enabledCategories'][number]) {
    const enabled = settings.enabledCategories.includes(category)
      ? settings.enabledCategories.filter((item) => item !== category)
      : [...settings.enabledCategories, category];

    onChange({ ...settings, enabledCategories: AMENITY_ORDER.filter((item) => enabled.includes(item)) });
  }

  return (
    <section className="settings-panel" aria-label="Cài đặt tìm kiếm">
      <label>
        <span>Bán kính</span>
        <select
          value={settings.radiusKm}
          onChange={(event) => onChange({ ...settings, radiusKm: Number(event.target.value) })}
        >
          <option value={1}>1 km</option>
          <option value={3}>3 km</option>
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
        </select>
      </label>

      <label>
        <span>Số kết quả mỗi nhóm</span>
        <select
          value={settings.maxResultsPerCategory}
          onChange={(event) => onChange({ ...settings, maxResultsPerCategory: Number(event.target.value) })}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
        </select>
      </label>

      <div className="category-toggle-list">
        {AMENITY_ORDER.map((category) => (
          <label key={category} className="category-toggle">
            <input
              type="checkbox"
              checked={settings.enabledCategories.includes(category)}
              onChange={() => toggleCategory(category)}
            />
            <span>{AMENITY_LABELS[category]}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Implement ResultsPanel**

Create `src/components/ResultsPanel.tsx`:

```tsx
import { ExternalLink, MapPinned } from 'lucide-react';
import { AMENITY_COLORS, AMENITY_LABELS, type AmenityCategory, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';
import type { PlacesByCategory } from '../domain/placeNormalizer';

type ResultsPanelProps = {
  groupedPlaces: PlacesByCategory;
  enabledCategories: AmenityCategory[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
};

export function ResultsPanel({ groupedPlaces, enabledCategories, selectedPlaceId, onSelectPlace }: ResultsPanelProps) {
  return (
    <section className="results-panel" aria-label="Kết quả gần địa điểm">
      {enabledCategories.map((category) => (
        <div className="result-group" key={category}>
          <h2>
            <span className="group-dot" style={{ background: AMENITY_COLORS[category] }} />
            {AMENITY_LABELS[category]}
          </h2>
          {groupedPlaces[category].length === 0 ? (
            <p className="empty-state">Chưa có kết quả trong bán kính này.</p>
          ) : (
            <div className="result-card-list">
              {groupedPlaces[category].map((place) => (
                <article
                  className={`result-card ${selectedPlaceId === place.id ? 'is-selected' : ''}`}
                  key={place.id}
                  onClick={() => onSelectPlace(place)}
                >
                  <div>
                    <h3>{place.name}</h3>
                    <p>{place.address}</p>
                    <strong>{formatDistance(place.distanceMeters)}</strong>
                  </div>
                  <div className="result-actions">
                    <a href={place.mapsUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>
                      <ExternalLink size={14} />
                      Mở Maps
                    </a>
                    <a href={place.directionsUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>
                      <MapPinned size={14} />
                      Chỉ đường
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
```

- [ ] **Step 6: Run component tests**

Run: `pnpm test:run src/components`

Expected: PASS.

- [ ] **Step 7: Run full tests and type check**

Run: `pnpm test:run && pnpm lint`

Expected: PASS and no TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add src/components src/domain package.json pnpm-lock.yaml
git commit -m "feat: add search settings and results UI"
```

---

### Task 7: Map View

**Files:**
- Create: `src/components/MapView.tsx`
- Test: `src/components/MapView.test.tsx`

- [ ] **Step 1: Write MapView tests**

Create `src/components/MapView.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Place } from '../domain/amenities';
import { MapView } from './MapView';

const center = { lat: 10.776889, lng: 106.700806 };
const place: Place = {
  id: 'sample-market-1',
  name: 'Chợ Bến Thành',
  category: 'market',
  address: 'Lê Lợi',
  location: { lat: 10.772549, lng: 106.698301 },
  distanceMeters: 550,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=market',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&origin=10,106&destination=10,106',
  source: 'sample',
};

describe('MapView', () => {
  it('renders an empty map prompt before search', () => {
    render(<MapView apiKey="" center={null} places={[]} selectedPlaceId={null} onSelectPlace={() => undefined} />);

    expect(screen.getByText('Nhập địa chỉ để xem bản đồ khu vực.')).toBeInTheDocument();
  });

  it('renders fallback markers without an API key', () => {
    render(<MapView apiKey="" center={center} places={[place]} selectedPlaceId={place.id} onSelectPlace={() => undefined} />);

    expect(screen.getByText('Bản đồ minh hoạ')).toBeInTheDocument();
    expect(screen.getByTitle('Chợ Bến Thành')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run MapView tests to verify failure**

Run: `pnpm test:run src/components/MapView.test.tsx`

Expected: FAIL because `MapView.tsx` does not exist.

- [ ] **Step 3: Implement MapView**

Create `src/components/MapView.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react';
import { AMENITY_COLORS, type Coordinate, type Place } from '../domain/amenities';
import { loadGoogleMaps } from '../providers/googleMapsLoader';

type MapViewProps = {
  apiKey: string;
  center: Coordinate | null;
  places: Place[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
};

export function MapView({ apiKey, center, places, selectedPlaceId, onSelectPlace }: MapViewProps) {
  const mapNode = useRef<HTMLDivElement | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    if (!apiKey || !center || !mapNode.current) {
      return;
    }

    let cancelled = false;

    async function renderGoogleMap() {
      try {
        const google = await loadGoogleMaps(apiKey);
        if (cancelled || !mapNode.current || !center) {
          return;
        }

        const map = new google.maps.Map(mapNode.current, {
          center,
          zoom: 14,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });

        new google.maps.Marker({
          map,
          position: center,
          title: 'Vị trí đã tìm',
        });

        places.forEach((place) => {
          const marker = new google.maps.Marker({
            map,
            position: place.location,
            title: place.name,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: AMENITY_COLORS[place.category],
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: selectedPlaceId === place.id ? 9 : 7,
            },
          });
          marker.addListener('click', () => onSelectPlace(place));
        });
      } catch {
        setMapError('Không tải được Google Map, đang hiển thị bản đồ minh hoạ.');
      }
    }

    void renderGoogleMap();

    return () => {
      cancelled = true;
    };
  }, [apiKey, center, onSelectPlace, places, selectedPlaceId]);

  if (!center) {
    return (
      <section className="map-panel map-panel-empty" aria-label="Bản đồ">
        <p>Nhập địa chỉ để xem bản đồ khu vực.</p>
      </section>
    );
  }

  if (apiKey && !mapError) {
    return <section ref={mapNode} className="map-panel" aria-label="Google Map" />;
  }

  return (
    <section className="map-panel map-fallback" aria-label="Bản đồ minh hoạ">
      <div className="map-fallback-label">Bản đồ minh hoạ</div>
      {mapError ? <div className="map-warning">{mapError}</div> : null}
      <button className="center-marker" title="Vị trí đã tìm" type="button" />
      {places.map((place, index) => (
        <button
          key={place.id}
          className={`fallback-marker ${selectedPlaceId === place.id ? 'is-selected' : ''}`}
          style={{
            background: AMENITY_COLORS[place.category],
            left: `${32 + ((index * 17) % 42)}%`,
            top: `${28 + ((index * 23) % 44)}%`,
          }}
          title={place.name}
          type="button"
          onClick={() => onSelectPlace(place)}
        />
      ))}
    </section>
  );
}
```

- [ ] **Step 4: Run MapView tests**

Run: `pnpm test:run src/components/MapView.test.tsx`

Expected: PASS.

- [ ] **Step 5: Run full tests and type check**

Run: `pnpm test:run && pnpm lint`

Expected: PASS and no TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add src/components src/providers
git commit -m "feat: add map view"
```

---

### Task 8: App Composition And Responsive Styling

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Test: `src/App.test.tsx`

- [ ] **Step 1: Replace App tests with integration behavior**

Replace `src/App.test.tsx` with:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders search, settings summary, and the app title', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
    expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
    expect(screen.getByText('5 nhóm tiện ích · 5 km · tối đa 10 kết quả/nhóm')).toBeInTheDocument();
  });

  it('searches with sample data when no API key is configured', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(await screen.findByText('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API')).toBeInTheDocument();
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run App tests to verify failure**

Run: `pnpm test:run src/App.test.tsx`

Expected: FAIL because the current `App.tsx` does not compose the new app.

- [ ] **Step 3: Compose the app**

Replace `src/App.tsx` with:

```tsx
import { Settings } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AMENITY_LABELS } from './domain/amenities';
import { SearchBar } from './components/SearchBar';
import { SettingsPanel } from './components/SettingsPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { MapView } from './components/MapView';
import { useNearbySearch } from './hooks/useNearbySearch';
import { GooglePlaceProvider } from './providers/googlePlaceProvider';
import { SamplePlaceProvider } from './providers/sampleProvider';
import type { Place } from './domain/amenities';

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const googleProvider = useMemo(() => new GooglePlaceProvider(apiKey), []);
  const sampleProvider = useMemo(() => new SamplePlaceProvider(), []);
  const searchState = useNearbySearch({ googleProvider, sampleProvider });
  const enabledLabel = `${searchState.settings.enabledCategories.length} nhóm tiện ích · ${searchState.settings.radiusKm} km · tối đa ${searchState.settings.maxResultsPerCategory} kết quả/nhóm`;

  return (
    <main className="app-layout">
      <section className="control-panel">
        <header className="app-header">
          <div>
            <h1>Tiện ích quanh địa điểm</h1>
            <p>Tìm trường học, chợ, bệnh viện, công viên và quán ăn quanh địa chỉ bạn nhập.</p>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Mở cài đặt"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <Settings size={18} />
          </button>
        </header>

        <SearchBar
          address={searchState.address}
          error={searchState.error}
          loading={searchState.loading}
          onAddressChange={searchState.setAddress}
          onSubmit={() => {
            setSelectedPlace(null);
            void searchState.search();
          }}
        />

        <div className="settings-summary">
          <span>{enabledLabel}</span>
          <button type="button" onClick={() => setSettingsOpen((open) => !open)}>
            Settings
          </button>
        </div>

        {settingsOpen ? (
          <SettingsPanel settings={searchState.settings} onChange={searchState.updateSettings} />
        ) : null}

        {searchState.notice ? <div className="notice-banner">{searchState.notice}</div> : null}

        <div className="amenity-chips" aria-label="Nhóm tiện ích đang bật">
          {searchState.settings.enabledCategories.map((category) => (
            <span key={category}>{AMENITY_LABELS[category]}</span>
          ))}
        </div>
      </section>

      <MapView
        apiKey={apiKey}
        center={searchState.center}
        places={searchState.places}
        selectedPlaceId={selectedPlace?.id ?? null}
        onSelectPlace={setSelectedPlace}
      />

      <section className="results-shell">
        <ResultsPanel
          groupedPlaces={searchState.groupedPlaces}
          enabledCategories={searchState.settings.enabledCategories}
          selectedPlaceId={selectedPlace?.id ?? null}
          onSelectPlace={setSelectedPlace}
        />
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Replace responsive styling**

Replace `src/styles.css` with:

```css
:root {
  color: #0f172a;
  background: #eef2f6;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
select {
  font: inherit;
}

button {
  cursor: pointer;
}

a {
  color: inherit;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.app-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(340px, 420px) 1fr;
  grid-template-rows: auto 1fr;
  grid-template-areas:
    "controls map"
    "results map";
  background: #eef2f6;
}

.control-panel {
  grid-area: controls;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border-right: 1px solid #d6dde8;
  background: #f8fafc;
}

.results-shell {
  grid-area: results;
  min-height: 0;
  padding: 0 18px 18px;
  border-right: 1px solid #d6dde8;
  background: #f8fafc;
  overflow-y: auto;
}

.app-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.app-header h1 {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
}

.app-header p {
  margin: 6px 0 0;
  color: #526173;
  font-size: 14px;
  line-height: 1.5;
}

.icon-button,
.settings-summary button {
  min-width: 38px;
  height: 38px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  color: #334155;
}

.search-bar {
  display: grid;
  grid-template-columns: 1fr 84px;
  gap: 8px;
}

.address-input,
.settings-panel select {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  color: #0f172a;
}

.address-input {
  height: 42px;
  padding: 0 12px;
}

.primary-button {
  height: 42px;
  border: 0;
  border-radius: 8px;
  background: #0f766e;
  color: #ffffff;
  font-weight: 700;
}

.primary-button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.field-error {
  grid-column: 1 / -1;
  margin: 0;
  color: #b91c1c;
  font-size: 13px;
}

.settings-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px;
  border: 1px solid #d6dde8;
  border-radius: 8px;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
}

.settings-summary button {
  height: 30px;
  min-width: 72px;
  color: #0f766e;
  font-weight: 700;
}

.settings-panel {
  display: grid;
  gap: 12px;
  padding: 12px;
  border: 1px solid #d6dde8;
  border-radius: 8px;
  background: #ffffff;
}

.settings-panel label {
  display: grid;
  gap: 6px;
  color: #475569;
  font-size: 13px;
}

.settings-panel select {
  height: 38px;
  padding: 0 10px;
}

.category-toggle-list {
  display: grid;
  gap: 8px;
}

.category-toggle {
  display: flex !important;
  grid-template-columns: none !important;
  align-items: center;
  gap: 8px !important;
}

.notice-banner {
  padding: 10px 12px;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  background: #fffbeb;
  color: #92400e;
  font-size: 13px;
}

.amenity-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.amenity-chips span {
  padding: 6px 9px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #334155;
  font-size: 12px;
  font-weight: 700;
}

.results-panel {
  display: grid;
  gap: 16px;
}

.result-group h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
  font-size: 15px;
}

.group-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
}

.result-card-list {
  display: grid;
  gap: 8px;
}

.result-card {
  display: grid;
  gap: 10px;
  padding: 12px;
  border: 1px solid #d6dde8;
  border-radius: 8px;
  background: #ffffff;
  text-align: left;
}

.result-card.is-selected {
  border-color: #0f766e;
  box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.12);
}

.result-card h3,
.result-card p {
  margin: 0;
}

.result-card h3 {
  font-size: 15px;
}

.result-card p {
  margin-top: 4px;
  color: #526173;
  font-size: 13px;
  line-height: 1.4;
}

.result-card strong {
  display: inline-block;
  margin-top: 8px;
  color: #0f766e;
  font-size: 13px;
}

.result-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.result-actions a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 9px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  color: #334155;
  text-decoration: none;
  font-size: 13px;
  font-weight: 700;
}

.empty-state {
  margin: 0;
  padding: 12px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  color: #64748b;
  font-size: 13px;
}

.map-panel {
  grid-area: map;
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: #dbeafe;
}

.map-panel-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: #475569;
}

.map-fallback {
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.38) 1px, transparent 1px),
    linear-gradient(rgba(255, 255, 255, 0.38) 1px, transparent 1px),
    linear-gradient(135deg, #dbeafe 0%, #eef2ff 45%, #dcfce7 100%);
  background-size: 64px 64px, 64px 64px, cover;
}

.map-fallback-label,
.map-warning {
  position: absolute;
  right: 16px;
  z-index: 2;
  border: 1px solid #d6dde8;
  border-radius: 8px;
  background: #ffffff;
  color: #334155;
  font-size: 13px;
}

.map-fallback-label {
  top: 16px;
  padding: 10px;
  font-weight: 700;
}

.map-warning {
  bottom: 16px;
  max-width: 260px;
  padding: 10px 12px;
}

.center-marker,
.fallback-marker {
  position: absolute;
  border: 2px solid #ffffff;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.24);
}

.center-marker {
  left: 50%;
  top: 50%;
  width: 20px;
  height: 20px;
  background: #0f172a;
}

.fallback-marker {
  width: 18px;
  height: 18px;
}

.fallback-marker.is-selected {
  width: 26px;
  height: 26px;
}

@media (max-width: 860px) {
  .app-layout {
    display: flex;
    flex-direction: column;
  }

  .control-panel {
    order: 1;
    border-right: 0;
    border-bottom: 1px solid #d6dde8;
  }

  .map-panel {
    order: 2;
    min-height: 380px;
  }

  .results-shell {
    order: 3;
    padding: 18px;
    border-right: 0;
  }
}
```

- [ ] **Step 5: Run App tests**

Run: `pnpm test:run src/App.test.tsx`

Expected: PASS.

- [ ] **Step 6: Run full tests and build**

Run: `pnpm test:run && pnpm lint && pnpm build`

Expected: PASS, no TypeScript errors, and Vite build succeeds.

- [ ] **Step 7: Commit**

```bash
git add src
git commit -m "feat: compose nearby amenities app"
```

---

### Task 9: Documentation, Environment Example, And Manual QA

**Files:**
- Create: `.env.example`
- Create: `README.md`
- Modify: `.gitignore`

- [ ] **Step 1: Create environment example**

Create `.env.example`:

```dotenv
VITE_GOOGLE_MAPS_API_KEY=
```

- [ ] **Step 2: Create README**

Create `README.md`:

```md
# Nearby Amenities Search

Vietnamese web app for finding nearby schools, supermarkets/markets, hospitals, parks, and restaurants from an entered address.

## Setup

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

## Google Maps API key

Create `.env.local` and set:

```dotenv
VITE_GOOGLE_MAPS_API_KEY=your_key_here
```

The app still runs without a key. Without a key, it shows sample places around a fixed demo coordinate in Ho Chi Minh City and displays a sample-data notice.

For public deployment, restrict the key by HTTP referrer in Google Cloud Console.

## Scripts

```bash
pnpm test:run
pnpm lint
pnpm build
```

## Manual QA

- Search with no API key and confirm sample-data notice appears.
- Confirm the search button sits on the same row as the address input.
- Open Settings and change radius, result count, and enabled amenity groups.
- Search again after changing settings and confirm results update.
- Confirm desktop split view shows the left controls/results column and map side by side.
- Confirm mobile viewport stacks search, map, and results.
- Click `Mở Maps` and `Chỉ đường` links from a result card.
- With a configured key, search a Vietnam address and confirm Google results appear.
```

- [ ] **Step 3: Create gitignore**

Create `.gitignore`:

```gitignore
node_modules/
dist/
coverage/
.env
.env.local
.env.*.local
.superpowers/
```

- [ ] **Step 4: Run verification**

Run: `pnpm test:run && pnpm lint && pnpm build`

Expected: PASS, no TypeScript errors, and Vite build succeeds.

- [ ] **Step 5: Start dev server for manual QA**

Run: `pnpm dev -- --host 127.0.0.1`

Expected: Vite prints a local URL such as `http://127.0.0.1:5173/`.

- [ ] **Step 6: Manual QA without API key**

In the browser:

1. Open the Vite URL.
2. Enter `Dinh Độc Lập, Quận 1, TP.HCM`.
3. Click `Tìm`.
4. Confirm the notice `Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API` appears.
5. Confirm result cards include `Chợ Bến Thành`, distance text, `Mở Maps`, and `Chỉ đường`.
6. Open Settings, change radius to `3 km`, disable `Công viên`, search again, and confirm park results disappear.
7. Resize to a mobile viewport and confirm the interface remains readable without overlapping controls.

- [ ] **Step 7: Commit**

```bash
git add .env.example .gitignore README.md
git commit -m "docs: document nearby amenities app"
```

---

## Final Verification

- [ ] Run: `pnpm test:run`
  - Expected: all tests pass.
- [ ] Run: `pnpm lint`
  - Expected: no TypeScript errors.
- [ ] Run: `pnpm build`
  - Expected: production build succeeds.
- [ ] Run: `git status --short`
  - Expected: no modified tracked files remain.

## Spec Coverage Self-Review

- Address input and same-row search button: Task 6 and Task 8.
- Five amenity groups: Task 2, Task 3, Task 6, and Task 8.
- Distances and sorting: Task 2.
- Google provider with sample fallback: Task 3, Task 4, Task 5, and Task 8.
- Settings panel for radius, limit, and categories: Task 6 and Task 8.
- Split desktop layout and mobile stacked layout: Task 8.
- Google Maps and directions actions: Task 2 and Task 6.
- Error, empty, loading, and fallback states: Task 5, Task 6, Task 8.
- Environment variable and docs: Task 9.
