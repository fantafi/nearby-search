# Astryx Full Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate the nearby amenities app from the custom Atlas/Tailwind UI surface to an Astryx-framed interface using the neutral Astryx theme.

**Architecture:** Keep the existing provider, hook, filtering, and selection data flow, but replace the UI frame with Astryx `Theme`, `AppShell`, and `Layout`. Convert controls and result surfaces to Astryx primitives, move selected-place detail into a reusable inspector panel, and keep only map-specific DOM/CSS exceptions inside `MapView`.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, React Testing Library, Tailwind CSS for the remaining app-specific layer, `@astryxdesign/core`, `@astryxdesign/theme-neutral`, `@astryxdesign/cli`, `@googlemaps/js-api-loader`, `lucide-react`.

## Global Constraints

- Design spec: `docs/superpowers/specs/2026-07-08-astryx-full-migration-design.md`
- No provider changes.
- No address autocomplete.
- No current-location button.
- No saved places, accounts, backend, persistence, or search history.
- No route preview, travel-time calculation, or Places details expansion.
- No replacement of Google Maps with a different map provider.
- No new runtime package beyond the installed Astryx packages.
- Use `@astryxdesign/core/reset.css`, `@astryxdesign/core/astryx.css`, and `@astryxdesign/theme-neutral/theme.css` at the app root.
- Wrap the React tree in Astryx `Theme` using `neutralTheme` from `@astryxdesign/theme-neutral/built`.
- The app frame must use `AppShell` and `Layout`.
- Results must render as dense rows, not card-wrapped list items.
- Keep native DOM only for the Google Maps ref container and dynamic fallback map markers.
- Run `pnpm lint`, `pnpm test:run`, `pnpm build`, and `pnpm exec astryx doctor` before completion.

---

## Source Spec

Design spec: `docs/superpowers/specs/2026-07-08-astryx-full-migration-design.md`

## File Structure

- Modify `package.json`
  - Add the `astryx.theme` field so `astryx doctor` can detect the neutral theme.
- Modify `src/main.tsx`
  - Import Astryx reset/core/theme CSS.
  - Wrap `<App />` in `<Theme theme={neutralTheme}>`.
- Modify `tsconfig.json`
  - Use TypeScript `Bundler` module resolution so Astryx package export subpaths resolve.
- Modify `src/styles.css`
  - Remove Atlas palette CSS variables and broad custom focus styling.
  - Keep Tailwind directives.
  - Keep only `.sr-only`, `.map-frame`, `.google-map-canvas`, and `.fallback-map-surface`.
- Modify `tailwind.config.ts`
  - Remove Atlas-specific color, shadow, and radius extensions.
- Modify `src/styles.test.ts`
  - Replace Atlas palette assertions with an Astryx/minimal-CSS contract.
- Modify `src/components/SearchBar.tsx`
  - Replace native input and submit button styling with `TextInput` and `Button`.
- Modify `src/components/QuickFilters.tsx`
  - Replace custom tab/radius buttons with `TabList`, `Tab`, `SegmentedControl`, `SegmentedControlItem`, `Text`, and `Banner`.
- Modify `src/components/SettingsPanel.tsx`
  - Replace native selects and checkboxes with `Section`, `FormLayout`, `Selector`, `CheckboxList`, and `CheckboxListItem`.
- Create `src/components/SelectedPlaceInspector.tsx`
  - Render selected-place detail with Astryx `Section`, `Heading`, `Text`, `MetadataList`, `Link`, and `IconButton`.
- Modify `src/components/ResultsPanel.tsx`
  - Replace category cards/articles with Astryx `List`, `ListItem`, `Token`, `Button`, `Link`, and `EmptyState`.
- Modify `src/components/MapView.tsx`
  - Remove the selected-place overlay rail.
  - Keep map load/marker/fit/pan behavior.
  - Convert map toolbar and no-center state to Astryx `Token` and `EmptyState`.
- Modify `src/App.tsx`
  - Compose the new `AppShell` + `Layout` frame.
  - Render start panel, map content, desktop inspector panel, and mobile inspector section.
- Modify tests:
  - `src/App.test.tsx`
  - `src/components/SearchBar.test.tsx`
  - `src/components/QuickFilters.test.tsx`
  - `src/components/SettingsPanel.test.tsx`
  - `src/components/ResultsPanel.test.tsx`
  - `src/components/MapView.test.tsx`
  - `src/styles.test.ts`

## Task 1: Wire Astryx Theme And Minimal CSS Contract

**Files:**
- Modify: `package.json`
- Modify: `src/main.tsx`
- Modify: `tsconfig.json`
- Modify: `src/styles.css`
- Modify: `tailwind.config.ts`
- Modify: `src/styles.test.ts`

**Interfaces:**
- Consumes: installed Astryx packages in `package.json`.
- Produces: app-wide Astryx theme context and CSS imports used by every later task.

- [ ] **Step 1: Write the failing style/root tests**

Replace `src/styles.test.ts` with:

```tsx
// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
const tailwindConfig = readFileSync(new URL('../tailwind.config.ts', import.meta.url), 'utf8');
const main = readFileSync(new URL('./main.tsx', import.meta.url), 'utf8');
const packageJson = readFileSync(new URL('../package.json', import.meta.url), 'utf8');

describe('Astryx styling contract', () => {
  it('loads Astryx base CSS and the neutral built theme at the app root', () => {
    expect(main).toContain("import '@astryxdesign/core/reset.css';");
    expect(main).toContain("import '@astryxdesign/core/astryx.css';");
    expect(main).toContain("import '@astryxdesign/theme-neutral/theme.css';");
    expect(main).toContain("import { Theme } from '@astryxdesign/core';");
    expect(main).toContain("import { neutralTheme } from '@astryxdesign/theme-neutral/built';");
    expect(main).toContain('<Theme theme={neutralTheme}>');
  });

  it('declares the neutral Astryx theme for doctor detection', () => {
    expect(packageJson).toContain('"astryx"');
    expect(packageJson).toContain('"theme": "@astryxdesign/theme-neutral"');
  });

  it('keeps Tailwind only as the residual utility layer', () => {
    expect(css).toContain('@tailwind base;');
    expect(css).toContain('@tailwind components;');
    expect(css).toContain('@tailwind utilities;');
    expect(css).toContain('.google-map-canvas');
    expect(css).not.toContain('--atlas-ink');
    expect(css).not.toContain('.result-card');
    expect(css).not.toContain('.quick-chip');
  });

  it('removes Atlas palette extensions from Tailwind config', () => {
    expect(tailwindConfig).not.toContain('atlas');
    expect(tailwindConfig).not.toContain("'atlas-soft'");
    expect(tailwindConfig).not.toContain("'atlas-lg'");
  });
});
```

- [ ] **Step 2: Run the focused style test and verify it fails**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/styles.test.ts
```

Expected: FAIL because `src/main.tsx` does not import Astryx CSS/theme and `styles.css`/`tailwind.config.ts` still contain Atlas tokens.

- [ ] **Step 3: Implement Astryx root wiring**

Change `src/main.tsx` to:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Theme } from '@astryxdesign/core';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Theme theme={neutralTheme}>
      <App />
    </Theme>
  </React.StrictMode>,
);
```

Add this top-level field to `package.json` after `"type": "module"`:

```json
  "astryx": {
    "theme": "@astryxdesign/theme-neutral"
  },
```

Replace `src/styles.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html,
  body,
  #root {
    min-width: 320px;
    min-height: 100%;
  }

  body {
    margin: 0;
  }
}

@layer components {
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

  .map-frame {
    height: 100%;
    min-height: 360px;
  }

  .google-map-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .fallback-map-surface {
    background:
      linear-gradient(90deg, color-mix(in srgb, currentColor 10%, transparent) 1px, transparent 1px),
      linear-gradient(color-mix(in srgb, currentColor 6%, transparent) 1px, transparent 1px),
      linear-gradient(135deg, #f7fafc, #eef4f8);
    background-size: 36px 36px, 36px 36px, 100% 100%;
  }
}
```

Replace `tailwind.config.ts` with:

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config;
```

Change `tsconfig.json` so the app compiler options use bundler resolution:

```json
    "moduleResolution": "Bundler",
```

- [ ] **Step 4: Verify the style test passes**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/styles.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add package.json src/main.tsx src/styles.css tailwind.config.ts src/styles.test.ts
git commit -m "feat: wire astryx theme"
```

Expected: commit succeeds with only the files listed above.

## Task 2: Migrate Search, Filter, And Settings Controls

**Files:**
- Modify: `src/components/SearchBar.tsx`
- Modify: `src/components/SearchBar.test.tsx`
- Modify: `src/components/QuickFilters.tsx`
- Modify: `src/components/QuickFilters.test.tsx`
- Modify: `src/components/SettingsPanel.tsx`
- Modify: `src/components/SettingsPanel.test.tsx`

**Interfaces:**
- Consumes: current props of `SearchBar`, `QuickFilters`, and `SettingsPanel`.
- Produces: the same public props, now rendered with Astryx controls.

- [ ] **Step 1: Write failing behavior tests for Astryx-accessible controls**

Update `src/components/SearchBar.test.tsx` to assert the visible address label and submit button:

```tsx
it('renders an Astryx-labeled address input and submit button', () => {
  render(<SearchBarHarness onSubmit={() => undefined} />);

  expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Tìm' })).toBeInTheDocument();
});
```

Update `src/components/QuickFilters.test.tsx` with this test:

```tsx
it('renders category tabs and radius segmented options with accessible labels', () => {
  render(
    <QuickFilters
      activeCategoryTab="all"
      settings={DEFAULT_SETTINGS}
      resultCount={8}
      searchRefreshNeeded={false}
      onCategoryTabChange={() => undefined}
      onChange={() => undefined}
    />,
  );

  expect(screen.getByRole('tab', { name: 'Tất cả' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('radio', { name: '5 km' })).toBeChecked();
  expect(screen.getByText('5 km · 5/nhóm · 8 điểm')).toBeInTheDocument();
});
```

Update `src/components/SettingsPanel.test.tsx` with this test:

```tsx
it('renders Astryx selectors and checkbox list for search settings', () => {
  const onChange = vi.fn();

  render(<SettingsPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);

  expect(screen.getByLabelText('Bán kính')).toBeInTheDocument();
  expect(screen.getByLabelText('Số kết quả mỗi nhóm')).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Danh mục tiện ích' })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run focused control tests and verify they fail**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/SearchBar.test.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx
```

Expected: FAIL because the components still use custom native markup and old roles/classes.

- [ ] **Step 3: Replace `SearchBar.tsx` with Astryx controls**

Use this implementation:

```tsx
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';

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
      className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!loading) {
          onSubmit();
        }
      }}
    >
      <TextInput
        label="Địa chỉ"
        value={address}
        onChange={onAddressChange}
        placeholder="Nhập địa chỉ"
        isDisabled={loading}
        isLoading={loading}
        hasClear
        status={error ? { type: 'error', message: error } : undefined}
      />
      <Button label={loading ? 'Đang tìm' : 'Tìm'} type="submit" variant="primary" isLoading={loading} />
    </form>
  );
}
```

- [ ] **Step 4: Replace `QuickFilters.tsx` with Astryx tabs and segmented radius**

Use this implementation:

```tsx
import { Banner } from '@astryxdesign/core/Banner';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { AMENITY_LABELS, AMENITY_ORDER, type AmenityCategory, type SearchSettings } from '../domain/amenities';

export type CategoryTab = AmenityCategory | 'all';

type QuickFiltersProps = {
  activeCategoryTab: CategoryTab;
  settings: SearchSettings;
  resultCount: number;
  searchRefreshNeeded: boolean;
  onCategoryTabChange: (category: CategoryTab) => void;
  onChange: (settings: SearchSettings) => void;
};

const RADIUS_OPTIONS = [1, 5, 10];
const categoryTabs: Array<{ label: string; value: CategoryTab }> = [
  { label: 'Tất cả', value: 'all' },
  ...AMENITY_ORDER.map((category) => ({ label: AMENITY_LABELS[category], value: category })),
];

export function QuickFilters({
  activeCategoryTab,
  settings,
  resultCount,
  searchRefreshNeeded,
  onCategoryTabChange,
  onChange,
}: QuickFiltersProps) {
  const summary = `${settings.radiusKm} km · ${settings.maxResultsPerCategory}/nhóm · ${resultCount} điểm`;

  return (
    <section aria-label="Filter nhanh" className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <Text type="label">Filter nhanh</Text>
        <Text type="supporting" hasTabularNumbers>
          {summary}
        </Text>
      </div>

      <TabList
        value={activeCategoryTab}
        onChange={(value) => onCategoryTabChange(value as CategoryTab)}
        size="sm"
        hasDivider
      >
        {categoryTabs.map((tab) => (
          <Tab key={tab.value} value={tab.value} label={tab.label} />
        ))}
      </TabList>

      <SegmentedControl
        label="Bán kính nhanh"
        value={String(settings.radiusKm)}
        onChange={(value) => onChange({ ...settings, radiusKm: Number(value) })}
        size="sm"
        layout="fill"
      >
        {RADIUS_OPTIONS.map((radiusKm) => (
          <SegmentedControlItem key={radiusKm} value={String(radiusKm)} label={`${radiusKm} km`} />
        ))}
      </SegmentedControl>

      {searchRefreshNeeded ? (
        <Banner status="warning" title="Tìm lại để cập nhật tiêu chí tìm kiếm." />
      ) : null}
    </section>
  );
}
```

- [ ] **Step 5: Replace `SettingsPanel.tsx` with Astryx form controls**

Use this implementation:

```tsx
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { Section } from '@astryxdesign/core/Section';
import { Selector } from '@astryxdesign/core/Selector';
import { AMENITY_LABELS, AMENITY_ORDER, type SearchSettings } from '../domain/amenities';

type SettingsPanelProps = {
  settings: SearchSettings;
  onChange: (settings: SearchSettings) => void;
};

const radiusOptions = [
  { value: '1', label: '1 km' },
  { value: '3', label: '3 km' },
  { value: '5', label: '5 km' },
  { value: '10', label: '10 km' },
];

const resultOptions = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '15', label: '15' },
];

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <Section padding={3} variant="transparent">
      <FormLayout>
        <Selector
          label="Bán kính"
          options={radiusOptions}
          value={String(settings.radiusKm)}
          onChange={(value) => onChange({ ...settings, radiusKm: Number(value) })}
        />
        <Selector
          label="Số kết quả mỗi nhóm"
          options={resultOptions}
          value={String(settings.maxResultsPerCategory)}
          onChange={(value) => onChange({ ...settings, maxResultsPerCategory: Number(value) })}
        />
        <CheckboxList
          label="Danh mục tiện ích"
          value={settings.enabledCategories}
          onChange={(values) =>
            onChange({
              ...settings,
              enabledCategories: AMENITY_ORDER.filter((category) => values.includes(category)),
            })
          }
          hasDividers
          density="compact"
        >
          {AMENITY_ORDER.map((category) => (
            <CheckboxListItem key={category} value={category} label={AMENITY_LABELS[category]} />
          ))}
        </CheckboxList>
      </FormLayout>
    </Section>
  );
}
```

- [ ] **Step 6: Run focused control tests and fix only behavior mismatches**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/SearchBar.test.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx
```

Expected: PASS. If Astryx renders a selector as a button plus listbox instead of a native combobox, update tests to use the actual accessible role/name while preserving the user behavior assertions.

- [ ] **Step 7: Commit**

Run:

```bash
git add src/components/SearchBar.tsx src/components/SearchBar.test.tsx src/components/QuickFilters.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.tsx src/components/SettingsPanel.test.tsx
git commit -m "feat: migrate controls to astryx"
```

Expected: commit succeeds with only control component files and tests.

## Task 3: Add Astryx Selected Place Inspector

**Files:**
- Create: `src/components/SelectedPlaceInspector.tsx`
- Create: `src/components/SelectedPlaceInspector.test.tsx`

**Interfaces:**
- Consumes: `Place` from `src/domain/amenities.ts`, `AMENITY_LABELS`, and `formatDistance`.
- Produces: `SelectedPlaceInspector({ place, onClearSelection })` for `App.tsx`.

- [ ] **Step 1: Write failing inspector tests**

Create `src/components/SelectedPlaceInspector.test.tsx`:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectedPlaceInspector } from './SelectedPlaceInspector';
import type { Place } from '../domain/amenities';

const place: Place = {
  id: 'food-1',
  name: 'Nhà hàng Ngon',
  address: '160 Pasteur, Quận 1',
  category: 'food',
  location: { lat: 10.776, lng: 106.7 },
  distanceMeters: 520,
  mapsUrl: 'https://maps.example/place',
  directionsUrl: 'https://maps.example/directions',
};

describe('SelectedPlaceInspector', () => {
  it('renders selected place metadata and navigation actions', () => {
    render(<SelectedPlaceInspector place={place} onClearSelection={() => undefined} />);

    const inspector = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });

    expect(within(inspector).getByRole('heading', { name: 'Nhà hàng Ngon' })).toBeInTheDocument();
    expect(within(inspector).getAllByText('520 m')).toHaveLength(2);
    expect(within(inspector).getByText('Nhà hàng')).toBeInTheDocument();
    expect(within(inspector).getByText('160 Pasteur, Quận 1')).toBeInTheDocument();
    expect(within(inspector).getByRole('link', { name: /Chỉ đường/ })).toHaveAttribute(
      'href',
      place.directionsUrl,
    );
    expect(within(inspector).getByRole('link', { name: /Mở Maps/ })).toHaveAttribute('href', place.mapsUrl);
  });

  it('calls onClearSelection from the close button', async () => {
    const user = userEvent.setup();
    const onClearSelection = vi.fn();

    render(<SelectedPlaceInspector place={place} onClearSelection={onClearSelection} />);

    await user.click(screen.getByRole('button', { name: 'Đóng chi tiết địa điểm' }));

    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run the inspector test and verify it fails**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/SelectedPlaceInspector.test.tsx
```

Expected: FAIL because `SelectedPlaceInspector.tsx` does not exist.

- [ ] **Step 3: Implement `SelectedPlaceInspector.tsx`**

Create `src/components/SelectedPlaceInspector.tsx`:

```tsx
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Section } from '@astryxdesign/core/Section';
import { ExternalLink, MapPinned, X } from 'lucide-react';
import { AMENITY_LABELS, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';

type SelectedPlaceInspectorProps = {
  place: Place;
  onClearSelection: () => void;
};

export function SelectedPlaceInspector({ place, onClearSelection }: SelectedPlaceInspectorProps) {
  return (
    <aside aria-label="Chi tiết địa điểm đã chọn" role="complementary">
      <Section padding={4}>
        <div className="grid gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Text type="supporting">{formatDistance(place.distanceMeters)}</Text>
              <Heading level={2}>
                {place.name}
              </Heading>
            </div>
            <IconButton
              label="Đóng chi tiết địa điểm"
              tooltip="Đóng chi tiết địa điểm"
              icon={<X size={16} aria-hidden="true" />}
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
            />
          </div>

          <MetadataList label={{ position: 'top' }}>
            <MetadataListItem label="Khoảng cách">{formatDistance(place.distanceMeters)}</MetadataListItem>
            <MetadataListItem label="Danh mục">{AMENITY_LABELS[place.category]}</MetadataListItem>
            <MetadataListItem label="Địa chỉ">{place.address}</MetadataListItem>
          </MetadataList>

          <div className="grid gap-2">
            <Link href={place.directionsUrl} isExternalLink isStandalone>
              <MapPinned size={16} aria-hidden="true" /> Chỉ đường
            </Link>
            <Link href={place.mapsUrl} isExternalLink isStandalone>
              <ExternalLink size={16} aria-hidden="true" /> Mở Maps
            </Link>
          </div>
        </div>
      </Section>
    </aside>
  );
}
```

- [ ] **Step 4: Run the inspector test and fix import/API mismatches**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/SelectedPlaceInspector.test.tsx
```

Expected: PASS. If `Link` renders the external-link accessible name with a localized new-tab suffix, keep the test regex form (`/Chỉ đường/`, `/Mở Maps/`) rather than asserting an exact name.

- [ ] **Step 5: Commit**

Run:

```bash
git add src/components/SelectedPlaceInspector.tsx src/components/SelectedPlaceInspector.test.tsx
git commit -m "feat: add astryx selected place inspector"
```

Expected: commit succeeds with the new inspector files.

## Task 4: Migrate Result Rows To Astryx List

**Files:**
- Modify: `src/components/ResultsPanel.tsx`
- Modify: `src/components/ResultsPanel.test.tsx`

**Interfaces:**
- Consumes: unchanged `ResultsPanelProps`.
- Produces: grouped dense list rows with separate select, Maps, and directions focus targets.

- [ ] **Step 1: Write failing list-row tests**

Update `src/components/ResultsPanel.test.tsx` with these assertions:

```tsx
it('renders grouped results as list rows with separate actions', () => {
  render(
    <ResultsPanel
      groupedPlaces={{ food: [samplePlace] }}
      enabledCategories={['food']}
      selectedPlaceId={null}
      onSelectPlace={() => undefined}
    />,
  );

  expect(screen.getByRole('list', { name: 'Nhà hàng' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Chọn Nhà hàng Ngon' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Mở Maps/ })).toHaveAttribute('href', samplePlace.mapsUrl);
  expect(screen.getByRole('link', { name: /Chỉ đường/ })).toHaveAttribute('href', samplePlace.directionsUrl);
});

it('renders compact empty state for enabled categories with no results', () => {
  render(
    <ResultsPanel groupedPlaces={{}} enabledCategories={['food']} selectedPlaceId={null} onSelectPlace={() => undefined} />,
  );

  expect(screen.getAllByText('Chưa có kết quả')).toHaveLength(2);
  expect(screen.getByText('Không có địa điểm trong bán kính và bộ lọc hiện tại.')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the results tests and verify they fail**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/ResultsPanel.test.tsx
```

Expected: FAIL because current results are custom card/article markup.

- [ ] **Step 3: Replace `ResultsPanel.tsx` with Astryx list rows**

Use this implementation:

```tsx
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { ExternalLink, MapPinned } from 'lucide-react';
import { AMENITY_LABELS, type AmenityCategory, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';
import type { PlacesByCategory } from '../domain/placeNormalizer';

type ResultsPanelProps = {
  groupedPlaces: PlacesByCategory;
  enabledCategories: AmenityCategory[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
};

function ResultActions({ place }: { place: Place }) {
  return (
    <div className="flex items-center gap-1">
      <Link href={place.mapsUrl} isExternalLink>
        <ExternalLink size={15} aria-hidden="true" />
        <span className="sr-only">Mở Maps</span>
      </Link>
      <Link href={place.directionsUrl} isExternalLink>
        <MapPinned size={15} aria-hidden="true" />
        <span className="sr-only">Chỉ đường</span>
      </Link>
    </div>
  );
}

export function ResultsPanel({ groupedPlaces, enabledCategories, selectedPlaceId, onSelectPlace }: ResultsPanelProps) {
  return (
    <section className="grid gap-4" aria-label="Kết quả gần địa điểm">
      {enabledCategories.map((category) => {
        const places = groupedPlaces[category] ?? [];
        const header = (
          <div className="flex items-center justify-between gap-3">
            <Text type="label">{AMENITY_LABELS[category]}</Text>
            <Token label={`${places.length}`} size="sm" color="gray" />
          </div>
        );

        return (
          <List key={category} header={header} hasDividers density="compact">
            {places.length === 0 ? (
              <ListItem
                label="Chưa có kết quả"
                description={
                  <EmptyState
                    title="Chưa có kết quả"
                    description="Không có địa điểm trong bán kính và bộ lọc hiện tại."
                    isCompact
                  />
                }
              />
            ) : (
              places.map((place) => (
                <ListItem
                  key={place.id}
                  label={place.name}
                  description={place.address}
                  isSelected={selectedPlaceId === place.id}
                  startContent={
                    <Button
                      label={`Chọn ${place.name}`}
                      variant={selectedPlaceId === place.id ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => onSelectPlace(place)}
                    />
                  }
                  endContent={
                    <div className="flex items-center gap-2">
                      <Token label={formatDistance(place.distanceMeters)} size="sm" color="teal" />
                      <ResultActions place={place} />
                    </div>
                  }
                />
              ))
            )}
          </List>
        );
      })}
    </section>
  );
}
```

- [ ] **Step 4: Run results tests and fix only accessible role mismatches**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/ResultsPanel.test.tsx
```

Expected: PASS. If `List` does not expose a named `list` role from the header content, assert the header text and row actions instead of the list role.

- [ ] **Step 5: Commit**

Run:

```bash
git add src/components/ResultsPanel.tsx src/components/ResultsPanel.test.tsx
git commit -m "feat: migrate results to astryx list"
```

Expected: commit succeeds with the result component and test.

## Task 5: Refactor Map Chrome And Remove Overlay Detail Rail

**Files:**
- Modify: `src/components/MapView.tsx`
- Modify: `src/components/MapView.test.tsx`

**Interfaces:**
- Consumes: existing `MapViewProps`.
- Produces: map rendering with Astryx toolbar/empty state and no selected-place detail overlay.

- [ ] **Step 1: Write failing map chrome tests**

Update `src/components/MapView.test.tsx`:

```tsx
it('renders an Astryx empty state before a center exists', () => {
  render(
    <MapView
      apiKey=""
      center={null}
      places={[]}
      radiusKm={5}
      selectedPlace={null}
      selectedPlaceId={null}
      onClearSelection={() => undefined}
      onSelectPlace={() => undefined}
    />,
  );

  expect(screen.getByRole('heading', { name: 'Nhập địa chỉ để xem bản đồ khu vực.' })).toBeInTheDocument();
});

it('does not render selected-place detail inside the map', () => {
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

  expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  expect(screen.getByText('Bản đồ minh hoạ')).toBeInTheDocument();
  expect(screen.getByText('1 điểm')).toBeInTheDocument();
  expect(screen.getByText('5 km')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the map tests and verify they fail**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/MapView.test.tsx
```

Expected: FAIL because the existing map still renders the overlay rail and custom empty state.

- [ ] **Step 3: Update map imports and remove `SelectedPlaceRail` helper**

In `src/components/MapView.tsx`:

- Remove imports for `ExternalLink`, `MapPinned`, and `X`.
- Keep `formatDistance` only if another branch still uses it. Remove it when unused.
- Add:

```tsx
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Token } from '@astryxdesign/core/Token';
```

Delete the local `SelectedPlaceRail` component and the `selectedPlaceRail` constant. Keep `selectedPlace` in props because Google pan behavior still uses it.

- [ ] **Step 4: Replace map branch chrome**

Use this helper inside `MapView.tsx`:

```tsx
function MapToolbar({ label, count, radiusKm }: { label: string; count: number; radiusKm: number }) {
  return (
    <div className="absolute left-3 right-3 top-3 z-[3] flex items-start justify-between gap-3 pointer-events-none">
      <Token label={label} size="sm" color="gray" />
      <div className="flex gap-2">
        <Token label={formatPointCount(count)} size="sm" color="gray" />
        <Token label={`${radiusKm} km`} size="sm" color="teal" />
      </div>
    </div>
  );
}
```

Replace the no-center branch with:

```tsx
if (!center) {
  return (
    <section aria-label="Bản đồ khu vực" className="map-frame grid place-items-center p-6 text-center">
      <EmptyState
        title="Nhập địa chỉ để xem bản đồ khu vực."
        description="Bản đồ và địa điểm gần đó sẽ xuất hiện sau khi tìm kiếm."
        isCompact
      />
    </section>
  );
}
```

Replace the Google map return with:

```tsx
return (
  <section aria-label="Bản đồ khu vực" className="map-frame relative overflow-hidden rounded-xl border">
    <div ref={mapRef} className="google-map-canvas" />
    <MapToolbar label="Google Map" count={places.length} radiusKm={radiusKm} />
  </section>
);
```

Replace the fallback map return opening with:

```tsx
return (
  <section aria-label="Bản đồ minh hoạ" className="map-frame fallback-map-surface relative overflow-hidden rounded-xl border">
    <MapToolbar label="Bản đồ minh hoạ" count={places.length} radiusKm={radiusKm} />
```

Keep fallback center marker and place marker buttons unchanged except for removing Atlas classes from `className`. Use:

```tsx
className="fallback-place-marker absolute z-[1] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow transition hover:scale-110"
```

- [ ] **Step 5: Run map tests**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/components/MapView.test.tsx
```

Expected: PASS. Existing Google marker, fit, and pan tests must still pass.

- [ ] **Step 6: Commit**

Run:

```bash
git add src/components/MapView.tsx src/components/MapView.test.tsx
git commit -m "feat: migrate map chrome to astryx"
```

Expected: commit succeeds with only map files.

## Task 6: Compose The Astryx AppShell Layout

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Consumes: migrated controls, results, map, and `SelectedPlaceInspector`.
- Produces: the final Astryx `AppShell` + `Layout` app frame.

- [ ] **Step 1: Write failing app layout tests**

Update `src/App.test.tsx` with:

```tsx
it('renders the Astryx app frame with start panel, map, and results', () => {
  renderApp();

  expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
  expect(screen.getByLabelText('Bảng tìm kiếm và kết quả')).toBeInTheDocument();
  expect(screen.getByLabelText('Bản đồ và vị trí')).toBeInTheDocument();
  expect(screen.getByLabelText('Kết quả gần địa điểm')).toBeInTheDocument();
});

it('opens selected place inspector outside the map when a result is selected', async () => {
  const user = userEvent.setup();
  renderApp();

  await user.type(screen.getByLabelText('Địa chỉ'), 'Quận 1');
  await user.click(screen.getByRole('button', { name: 'Tìm' }));
  const selectButtons = await screen.findAllByRole('button', { name: /Chọn/ });
  await user.click(selectButtons[0]);

  expect(screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run app tests and verify they fail**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/App.test.tsx
```

Expected: FAIL because `App.tsx` still uses the custom grid root and no external inspector panel.

- [ ] **Step 3: Update `App.tsx` imports**

Add:

```tsx
import { AppShell } from '@astryxdesign/core/AppShell';
import { Layout, LayoutContent, LayoutHeader, LayoutPanel } from '@astryxdesign/core/Layout';
import { Banner } from '@astryxdesign/core/Banner';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { SelectedPlaceInspector } from './components/SelectedPlaceInspector';
```

Remove `MapPin` and `Settings` from the lucide import if no longer used. Keep state/data logic unchanged.

- [ ] **Step 4: Replace the JSX return with the Astryx frame**

Replace the current `return (...)` in `App.tsx` with this structure:

```tsx
return (
  <AppShell height="fill" contentPadding={0} variant="section">
    <Layout
      height="fill"
      header={
        <LayoutHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Heading level={1}>
                Tiện ích quanh địa điểm
              </Heading>
              <Text type="supporting">Tìm trường học, chợ, bệnh viện, công viên và nhà hàng quanh một địa chỉ.</Text>
            </div>
            {searchState.usedFallback ? <Token label="Dữ liệu mẫu" color="teal" /> : null}
          </div>
        </LayoutHeader>
      }
      start={
        <LayoutPanel label="Bảng tìm kiếm và kết quả" hasDivider>
          <div className="grid gap-4 p-4">
            <SearchBar
              address={searchState.address}
              error={searchState.error}
              loading={searchState.loading}
              onAddressChange={searchState.setAddress}
              onSubmit={handleSearch}
            />
            <QuickFilters
              activeCategoryTab={activeCategoryTab}
              settings={searchState.settings}
              resultCount={visiblePlaces.length}
              searchRefreshNeeded={searchRefreshNeeded}
              onCategoryTabChange={setActiveCategoryTab}
              onChange={searchState.updateSettings}
            />
            <SettingsPanel settings={searchState.settings} onChange={searchState.updateSettings} />
            {searchState.notice ? <Banner status="info" title={searchState.notice} /> : null}
            <div role="status" className="flex items-center justify-between gap-3">
              <Text type="label">
                {visiblePlaces.length} địa điểm trong bán kính {searchState.settings.radiusKm} km
              </Text>
            </div>
            <ResultsPanel
              groupedPlaces={visibleGroupedPlaces}
              enabledCategories={resultsPanelCategories}
              selectedPlaceId={selectedPlaceId}
              onSelectPlace={handleSelectPlace}
            />
          </div>
        </LayoutPanel>
      }
      end={
        visibleSelectedPlace ? (
          <LayoutPanel label="Chi tiết địa điểm" hasDivider>
            <SelectedPlaceInspector place={visibleSelectedPlace} onClearSelection={handleClearSelection} />
          </LayoutPanel>
        ) : undefined
      }
    >
      <LayoutContent>
        <section aria-label="Bản đồ và vị trí" className="grid h-full min-h-[420px] p-4">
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
          {visibleSelectedPlace ? (
            <div className="mt-4 lg:hidden">
              <SelectedPlaceInspector place={visibleSelectedPlace} onClearSelection={handleClearSelection} />
            </div>
          ) : null}
        </section>
      </LayoutContent>
    </Layout>
  </AppShell>
);
```

Keep these handlers/data derivations from the current file:

- `handleSearch`
- `handleSelectPlace`
- `handleClearSelection`
- `visibleSelectedPlace`
- `selectedPlaceId`
- `searchRefreshNeeded`
- the effect that clears hidden selections

- [ ] **Step 5: Run app tests**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run src/App.test.tsx
```

Expected: PASS. If `LayoutHeader` or `LayoutContent` import names differ in the installed Astryx package, inspect `node_modules/@astryxdesign/core/Layout/dist/index.d.ts` and update only the import names while preserving the frame structure.

- [ ] **Step 6: Commit**

Run:

```bash
git add src/App.tsx src/App.test.tsx
git commit -m "feat: compose astryx app shell"
```

Expected: commit succeeds with `App` files.

## Task 7: Full Verification, Doctor, And Responsive QA

**Files:**
- Modify tests only when the full run exposes behavior assertions tied to old Atlas markup.
- Do not introduce new features in this task.

**Interfaces:**
- Consumes: completed Tasks 1 through 6.
- Produces: verified Astryx migration.

- [ ] **Step 1: Run lint**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm lint
```

Expected: exit 0.

- [ ] **Step 2: Run the full test suite**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm test:run
```

Expected: exit 0 with all test files passing.

- [ ] **Step 3: Run the production build**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm build
```

Expected: exit 0 and Vite writes `dist/`.

- [ ] **Step 4: Run Astryx doctor**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm exec astryx doctor
```

Expected: exit 0. Expected report includes no failures, core/CLI alignment pass, AI agent docs pass, and theme package wiring pass through `package.json astryx.theme`.

- [ ] **Step 5: Run local app for manual QA**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin:$PATH pnpm dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL. Keep the server running for browser QA, then stop it after screenshots/checks are complete.

- [ ] **Step 6: Manual QA checklist**

In the browser:

- Load the app without `VITE_GOOGLE_MAPS_API_KEY` and confirm the sample-data banner appears.
- Search with blank input and confirm the Astryx address field shows the validation message.
- Search for `Quận 1` and confirm fallback places render.
- Change category tabs and confirm result rows update.
- Change radius shortcut and result-count selector and confirm counts update.
- Toggle enabled categories and confirm hidden categories disappear.
- Select a result row and confirm the right inspector appears on desktop.
- Select a fallback marker and confirm the same inspector content updates.
- Click `Chỉ đường` and `Mở Maps` links and confirm their `href` targets match the selected place data.
- Check 1440px, 1024px, 375px, and 320px widths for no horizontal overflow.

- [ ] **Step 7: Commit final verification fixes**

If verification required test or layout fixes, run:

```bash
git add src package.json tailwind.config.ts
git commit -m "fix: complete astryx migration verification"
```

Expected: commit succeeds only when there were fixes after Task 6. If no files changed during Task 7, skip this commit.
