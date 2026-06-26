# Fresh Civic Map Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the approved Fresh Civic Map visual refresh so the nearby amenities MVP feels brighter, newer, and easier to operate while preserving the existing search, filters, settings, map, and results workflow.

**Architecture:** Keep the existing React component tree and provider behavior unchanged. Use `src/styles.css` as the main design-system layer, update only the inline map safety styles in `src/components/MapView.tsx`, and add focused Vitest coverage for the approved palette and fallback map chrome.

**Tech Stack:** React 18, Vite 6, TypeScript, Vitest, Testing Library, CSS custom properties, lucide-react.

---

## File Structure

- Modify `src/styles.css`: central Fresh Civic Map tokens, page background, search controls, quick filters, settings popover, notice, result summary, map frame, map chrome, result list, responsive rules.
- Modify `src/components/MapView.tsx`: update the inline fallback/empty/google map frame styles that override CSS and must match the new radius, borders, center marker, and illustrative map grid.
- Modify `src/components/MapView.test.tsx`: add an assertion for the fresh fallback map palette and grid style.
- Create `src/styles.test.ts`: lock the approved design tokens and guard against the old blue-gray primary color returning.
- Do not modify providers, data fetching, category logic, result ordering, Google Maps loading, or `.superpowers/brainstorm/**` scratch files.

Use this package command prefix from the current workspace because the local `pnpm` shim is unreliable in this environment:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs
```

### Task 1: Design Token Contract

**Files:**
- Create: `src/styles.test.ts`
- Modify: `src/styles.css:1-30`

- [ ] **Step 1: Write the failing palette test**

Create `src/styles.test.ts` with this complete content:

```ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');

describe('Fresh Civic Map design tokens', () => {
  it('uses the approved mint, sky, teal, and deep text palette', () => {
    expect(css).toContain('--page-bg: #f5fffb;');
    expect(css).toContain('--page-bg-secondary: #e8f6ff;');
    expect(css).toContain('--surface-strong: #eef9f3;');
    expect(css).toContain('--primary: #0f8a7c;');
    expect(css).toContain('--primary-dark: #0a665d;');
    expect(css).toContain('--text: #15333b;');
  });

  it('keeps the five amenity categories visually distinct', () => {
    expect(css).toContain('--school: #2563eb;');
    expect(css).toContain('--market: #16a34a;');
    expect(css).toContain('--hospital: #dc2626;');
    expect(css).toContain('--park: #d97706;');
    expect(css).toContain('--food: #7c3aed;');
  });

  it('does not use the previous blue-gray primary palette', () => {
    expect(css).not.toContain('#1f5f8b');
    expect(css).not.toContain('#164a70');
    expect(css).not.toContain('#eef2f7');
  });
});
```

- [ ] **Step 2: Run the palette test and verify it fails**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/styles.test.ts
```

Expected: FAIL because `src/styles.css` still contains the old `#1f5f8b`, `#164a70`, and `#eef2f7` palette.

- [ ] **Step 3: Replace the root tokens**

Replace the `:root` block in `src/styles.css` with this exact block:

```css
:root {
  color: #15333b;
  background: #f5fffb;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  --page-bg: #f5fffb;
  --page-bg-secondary: #e8f6ff;
  --surface: #ffffff;
  --surface-soft: #f7fffc;
  --surface-strong: #eef9f3;
  --text: #15333b;
  --muted: #587079;
  --muted-strong: #365963;
  --border: #cfece5;
  --border-strong: #9dd6cd;
  --primary: #0f8a7c;
  --primary-dark: #0a665d;
  --primary-soft: #e5f8f4;
  --primary-wash: #f1fffb;
  --sky: #2a9df4;
  --sky-soft: #e8f6ff;
  --warning: #8a5a00;
  --warning-soft: #fff8db;
  --ring: rgba(15, 138, 124, 0.28);
  --shadow-sm: 0 1px 2px rgba(21, 51, 59, 0.06);
  --shadow-md: 0 14px 34px rgba(21, 51, 59, 0.1);
  --shadow-lg: 0 22px 56px rgba(21, 51, 59, 0.14);
  --radius: 10px;
  --school: #2563eb;
  --market: #16a34a;
  --hospital: #dc2626;
  --park: #d97706;
  --food: #7c3aed;
}
```

Update `body` so the app has a default text and background color:

```css
body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background: var(--page-bg);
  color: var(--text);
}
```

- [ ] **Step 4: Refresh the shell, brand, search, and primary action styles**

Replace the matching selector blocks in `src/styles.css` with this content:

```css
.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(380px, 420px) minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas:
    "controls map"
    "results map";
  gap: 16px;
  padding: 16px;
  background:
    linear-gradient(135deg, var(--page-bg) 0%, var(--page-bg-secondary) 48%, var(--surface-strong) 100%),
    var(--page-bg);
}

.brand-lockup > svg,
.brand-mark {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border: 1px solid #bfe8df;
  border-radius: var(--radius);
  padding: 7px;
  background: linear-gradient(180deg, #ffffff, var(--primary-soft));
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

.app-header h1 {
  margin: 0;
  color: var(--text);
  font-size: 1.36rem;
  font-weight: 850;
  line-height: 1.08;
  letter-spacing: 0;
}

.icon-button,
.settings-icon-button {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.92);
  color: var(--muted-strong);
  cursor: pointer;
  box-shadow: var(--shadow-sm);
}

.icon-button:hover:not(:disabled),
.settings-icon-button:hover:not(:disabled),
.settings-icon-button[aria-expanded="true"] {
  border-color: var(--border-strong);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.address-input,
.settings-panel select {
  min-width: 0;
  width: 100%;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.96);
  color: var(--text);
  box-shadow: var(--shadow-sm);
}

.address-input {
  height: 44px;
  padding: 0 12px;
  font-size: 0.96rem;
}

.address-input::placeholder {
  color: #719099;
}

.primary-button {
  min-width: 64px;
  height: 44px;
  border: 0;
  border-radius: var(--radius);
  padding: 0 16px;
  background: var(--primary);
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 850;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 12px 22px rgba(15, 138, 124, 0.2);
}

.primary-button:hover:not(:disabled) {
  background: var(--primary-dark);
}
```

- [ ] **Step 5: Run the palette test and commit**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/styles.test.ts
```

Expected: PASS.

Commit:

```bash
git add src/styles.css src/styles.test.ts
git commit -m "style: add fresh civic map design tokens"
```

### Task 2: Quick Filters And Settings Surface

**Files:**
- Modify: `src/styles.css:253-437`
- Test: `src/styles.test.ts`

- [ ] **Step 1: Run the design-token test before editing**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/styles.test.ts
```

Expected: PASS.

- [ ] **Step 2: Replace quick filter and chip styles**

Replace the matching selector blocks in `src/styles.css` with this content:

```css
.quick-filters {
  display: grid;
  gap: 10px;
  padding: 12px;
  border: 1px solid rgba(159, 214, 205, 0.78);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.74);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(14px);
}

.quick-filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--muted-strong);
  font-size: 0.8rem;
  font-weight: 850;
  line-height: 1.2;
}

.quick-filter-header span {
  text-transform: uppercase;
}

.quick-filter-header strong {
  color: var(--text);
  font-size: 0.78rem;
  font-weight: 850;
  text-align: right;
}

.quick-chip-row,
.quick-radius-row {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  min-width: 0;
}

.quick-chip,
.radius-chip {
  max-width: 100%;
  min-height: 32px;
  border: 1px solid rgba(159, 214, 205, 0.84);
  border-radius: 999px;
  padding: 7px 10px;
  background: rgba(255, 255, 255, 0.88);
  color: var(--muted-strong);
  font-size: 0.84rem;
  font-weight: 850;
  line-height: 1;
  white-space: normal;
  cursor: pointer;
  box-shadow: 0 1px 1px rgba(21, 51, 59, 0.04);
}

.quick-chip:hover:not(:disabled),
.radius-chip:hover:not(:disabled) {
  border-color: var(--border-strong);
  background: var(--surface-soft);
}

.quick-chip.is-active,
.radius-chip.is-active {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
}
```

Keep the existing category-specific active color blocks, but update `.filter-refresh-hint` to this:

```css
.filter-refresh-hint {
  margin: 0;
  border-left: 3px solid #e9bf45;
  padding-left: 9px;
  color: var(--warning);
  font-size: 0.86rem;
  font-weight: 800;
  line-height: 1.35;
}
```

- [ ] **Step 3: Replace settings and notice styles**

Replace the matching selector blocks in `src/styles.css` with this content:

```css
.settings-collapsible {
  position: absolute;
  top: 48px;
  right: 0;
  width: min(100%, 360px);
  z-index: 8;
  pointer-events: none;
}

.settings-panel-content {
  border: 1px solid rgba(159, 214, 205, 0.86);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: var(--shadow-lg);
  pointer-events: auto;
  overflow: hidden;
}

.settings-panel {
  display: grid;
  gap: 13px;
  padding: 14px;
}

.settings-panel label {
  display: grid;
  gap: 6px;
  color: var(--muted-strong);
  font-size: 0.88rem;
  font-weight: 850;
}

.settings-panel select {
  height: 40px;
  padding: 0 10px;
  color: var(--text);
}

.category-toggle-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.category-toggle {
  min-height: 38px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 8px 9px;
  background: var(--surface-soft);
  color: var(--muted-strong);
}

.category-toggle input {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
  accent-color: var(--primary);
}

.notice-banner {
  border: 1px solid #e9bf45;
  border-radius: var(--radius);
  padding: 10px 12px;
  background: var(--warning-soft);
  color: #6f4d00;
  font-size: 0.9rem;
  font-weight: 800;
  line-height: 1.35;
}
```

- [ ] **Step 4: Run focused interaction tests**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx src/App.test.tsx
```

Expected: PASS, with settings still opening from the icon and quick filters still changing category/radius state.

- [ ] **Step 5: Commit**

```bash
git add src/styles.css
git commit -m "style: polish filters and settings surface"
```

### Task 3: Map Frame And Fallback Map Chrome

**Files:**
- Modify: `src/components/MapView.tsx:20-81`
- Modify: `src/components/MapView.tsx:306-319`
- Modify: `src/components/MapView.test.tsx`
- Modify: `src/styles.css:493-582`

- [ ] **Step 1: Add a failing fallback-map palette test**

In `src/components/MapView.test.tsx`, add this test after `renders a fallback map without an API key and shows a place marker button`:

```tsx
  it('uses the fresh civic fallback map palette', () => {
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

    const fallbackMap = screen.getByLabelText('Bản đồ minh hoạ');
    const inlineStyle = fallbackMap.getAttribute('style') ?? '';

    expect(fallbackMap).toHaveStyle({ borderRadius: '20px', backgroundSize: '42px 42px, 42px 42px, 100% 100%' });
    expect(inlineStyle).toContain('#f5fffb');
    expect(inlineStyle).toContain('rgba(15, 138, 124, 0.14)');
  });
```

- [ ] **Step 2: Run the map test and verify it fails**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/components/MapView.test.tsx
```

Expected: FAIL because `MapView.tsx` still uses an 8px inline radius and the older gray fallback grid.

- [ ] **Step 3: Replace the inline map frame constants**

In `src/components/MapView.tsx`, replace the constants from `panelStyle` through `centerMarkerStyle` with this content:

```tsx
const panelStyle: CSSProperties = {
  position: 'relative',
  minHeight: 360,
  overflow: 'hidden',
  border: '1px solid #bfe8df',
  borderRadius: 20,
  background: '#f5fffb',
};

const emptyPanelStyle: CSSProperties = {
  ...panelStyle,
  display: 'grid',
  placeItems: 'center',
  padding: 24,
  color: '#38636c',
  textAlign: 'center',
};

const fallbackPanelStyle: CSSProperties = {
  ...panelStyle,
  background:
    'linear-gradient(90deg, rgba(15, 138, 124, 0.14) 1px, transparent 1px), linear-gradient(rgba(42, 157, 244, 0.12) 1px, transparent 1px), linear-gradient(135deg, rgba(15, 138, 124, 0.08), rgba(42, 157, 244, 0.06)), #f5fffb',
  backgroundSize: '42px 42px, 42px 42px, 100% 100%',
};

const mapCanvasStyle: CSSProperties = {
  ...panelStyle,
  width: '100%',
};

const googleMapCanvasStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
};

const mapToolbarStyle: CSSProperties = {
  position: 'absolute',
  top: 14,
  left: 14,
  right: 14,
  zIndex: 2,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  pointerEvents: 'none',
};

const centerMarkerStyle: CSSProperties = {
  position: 'absolute',
  left: '50%',
  top: '50%',
  width: 18,
  height: 18,
  borderRadius: '50%',
  background: '#15333b',
  border: '3px solid #ffffff',
  boxShadow: '0 8px 18px rgba(21, 51, 59, 0.24)',
  transform: 'translate(-50%, -50%)',
};
```

In the fallback marker inline style, replace the selected marker border and shadow values with these:

```tsx
              border: isSelected ? '3px solid #15333b' : '2px solid #ffffff',
              background: AMENITY_COLORS[place.category],
              boxShadow: '0 10px 20px rgba(21, 51, 59, 0.22)',
```

- [ ] **Step 4: Replace the map CSS chrome**

Replace the matching selector blocks in `src/styles.css` with this content:

```css
.map-view {
  width: 100%;
  height: 100%;
  overflow: hidden;
  border: 1px solid #bfe8df;
  border-radius: 20px;
  background: #f5fffb;
  box-shadow: var(--shadow-lg);
}

.google-map-canvas {
  width: 100%;
  height: 100%;
  min-height: 100%;
  background: var(--page-bg-secondary);
}

.map-toolbar {
  top: 14px;
  right: 14px;
  left: 14px;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  pointer-events: none;
}

.map-toolbar p {
  margin: 0;
  border: 1px solid rgba(159, 214, 205, 0.84);
  border-radius: 999px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.92);
  color: var(--muted-strong);
  font-size: 0.78rem;
  font-weight: 850;
  line-height: 1;
  box-shadow: 0 8px 18px rgba(21, 51, 59, 0.1);
  backdrop-filter: blur(12px);
}

.map-pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 7px;
  pointer-events: none;
}

.map-pills span {
  border: 1px solid rgba(159, 214, 205, 0.84);
  border-radius: 999px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.92);
  color: var(--muted-strong);
  font-size: 0.78rem;
  font-weight: 850;
  line-height: 1;
  box-shadow: 0 8px 18px rgba(21, 51, 59, 0.1);
  backdrop-filter: blur(12px);
}

.map-view-empty {
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
}

.map-view p {
  max-width: 30rem;
}

.fallback-place-marker {
  transition:
    border-color 160ms ease,
    transform 160ms ease,
    width 160ms ease,
    height 160ms ease;
}

.fallback-place-marker:hover,
.fallback-place-marker:focus-visible {
  transform: translate(-50%, -50%) scale(1.12) !important;
}

.fallback-place-marker.is-selected {
  z-index: 3;
}
```

- [ ] **Step 5: Run map tests and commit**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/components/MapView.test.tsx src/styles.test.ts
```

Expected: PASS.

Commit:

```bash
git add src/components/MapView.tsx src/components/MapView.test.tsx src/styles.css
git commit -m "style: refresh map chrome"
```

### Task 4: Result List And Summary Refinement

**Files:**
- Modify: `src/styles.css:439-740`
- Test: `src/components/ResultsPanel.test.tsx`

- [ ] **Step 1: Run result tests before editing**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/components/ResultsPanel.test.tsx
```

Expected: PASS, including accessible labels and compact result actions.

- [ ] **Step 2: Replace summary, amenity chip, and result styles**

Replace the matching selector blocks in `src/styles.css` with this content:

```css
.amenity-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.amenity-chip {
  max-width: 100%;
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.86);
  color: var(--muted-strong);
  font-size: 0.84rem;
  font-weight: 850;
  line-height: 1.2;
}

.result-summary-strip {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  border: 1px solid rgba(159, 214, 205, 0.78);
  border-radius: var(--radius);
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.92);
  color: var(--muted-strong);
  font-size: 0.86rem;
  font-weight: 850;
  line-height: 1.25;
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(14px);
}

.summary-pill,
.data-source-pill {
  flex: 0 0 auto;
  border: 1px solid #bfe8df;
  border-radius: 999px;
  padding: 4px 8px;
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: 0.75rem;
  font-weight: 850;
  line-height: 1;
}

.results-panel {
  display: grid;
  gap: 10px;
}

.result-group {
  display: grid;
  gap: 7px;
}

.result-group h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 4px 2px;
  color: var(--muted-strong);
  font-size: 0.82rem;
  font-weight: 850;
  line-height: 1.25;
  letter-spacing: 0;
}

.group-dot {
  width: 8px;
  height: 8px;
  flex: 0 0 8px;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(21, 51, 59, 0.05);
}

.empty-state {
  margin: 0;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.4;
}

.result-card-list {
  display: grid;
  gap: 7px;
}

.result-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 10px;
  border: 1px solid rgba(207, 236, 229, 0.96);
  border-radius: var(--radius);
  padding: 11px 12px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 1px 2px rgba(21, 51, 59, 0.04);
}

.result-card:hover {
  border-color: var(--border-strong);
  background: #fbfffd;
}

.result-card.is-selected {
  border-color: var(--primary);
  background: var(--primary-wash);
  box-shadow: inset 3px 0 0 var(--primary);
}

.result-card-main {
  min-width: 0;
  display: grid;
  gap: 6px;
}

.result-card-heading-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}

.result-distance {
  flex: 0 0 auto;
  padding-top: 2px;
  color: var(--primary-dark);
  font-size: 0.78rem;
  font-weight: 850;
  line-height: 1.2;
}

.result-card h3 {
  margin: 0;
  min-width: 0;
  font-size: 0.99rem;
  line-height: 1.25;
  letter-spacing: 0;
}

.result-card-select {
  max-width: 100%;
  display: block;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--text);
  font-weight: 850;
  text-align: left;
  cursor: pointer;
}

.result-card-select:hover {
  color: var(--primary);
}

.result-card p {
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.42;
}

.result-actions {
  display: flex;
  gap: 6px;
}

.result-actions a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0;
  background: var(--surface-soft);
  color: var(--muted-strong);
  text-decoration: none;
}

.result-actions a:hover {
  border-color: var(--border-strong);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.result-actions svg {
  flex: 0 0 auto;
}
```

- [ ] **Step 3: Run result tests and full automated verification**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run
```

Expected: PASS.

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs lint
```

Expected: PASS.

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs build
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/styles.css
git commit -m "style: refine fresh civic results list"
```

### Task 5: Browser Fidelity QA

**Files:**
- Modify: `src/styles.css` only if a browser-visible spacing, overflow, or fidelity mismatch remains.
- Test: Browser/IAB visual QA, `src/styles.test.ts`, full Vitest/lint/build.

- [ ] **Step 1: Start or reuse the local dev server**

Run in a separate terminal:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL, usually `http://127.0.0.1:5173/`. Use the printed URL for the browser checks.

- [ ] **Step 2: Desktop browser QA**

Use the Browser/IAB skill at the local URL and perform these checks:

```text
1. Load the app.
2. Confirm the first screen is not blank and has no framework error overlay.
3. Confirm the palette is mint/sky/teal, not blue-gray.
4. Enter: Dinh Độc Lập, Quận 1, TP.HCM
5. Press Tìm.
6. Confirm sample-data notice appears when the sample provider is used.
7. Confirm the map chrome shows label, point count, and radius pills.
8. Toggle one quick category filter and confirm result list and markers update together.
9. Open settings from the gear icon and confirm the desktop popover overlays without moving the map.
10. Confirm result cards remain compact and do not repeat category labels inside each card.
11. Confirm the Mở Maps and Chỉ đường icon buttons still show tooltips and accessible labels.
```

Expected: all checks pass.

- [ ] **Step 3: Mobile browser QA at 375px and 320px widths**

Use Browser/IAB viewport controls or equivalent browser automation to check both widths:

```text
1. Set viewport width to 375px.
2. Reload the local URL.
3. Confirm header, search, and quick filters appear before the map.
4. Confirm address input and Tìm button stay on one row.
5. Confirm quick chips wrap without horizontal scrolling.
6. Search Dinh Độc Lập, Quận 1, TP.HCM.
7. Confirm map appears before results.
8. Confirm settings opens as a full-width panel that fits the viewport.
9. Repeat the same checks at 320px width.
```

Expected: no horizontal overflow at 375px or 320px; search row remains one line.

- [ ] **Step 4: Capture implementation screenshot and compare with accepted concept**

Accepted concept/reference HTML:

```text
/Users/taiph/Documents/location/.superpowers/brainstorm/32162-1782445134/content/fresh-civic-map-design.html
```

Use Browser/IAB to capture the accepted concept HTML as a PNG under `/private/tmp`:

```text
/private/tmp/fresh-civic-map-reference.png
```

Use Browser/IAB to capture the latest implementation screenshot after searching `Dinh Độc Lập, Quận 1, TP.HCM`. Save the screenshot under `/private/tmp`:

```text
/private/tmp/fresh-civic-map-implementation.png
```

Open both PNG files with `view_image`. Compare these five points and fix `src/styles.css` when the render visibly drifts:

```text
1. Palette: mint/sky page wash, teal primary button, deep blue-green text.
2. Control hierarchy: search row is the most obvious starting action.
3. Filter/settings surfaces: light, modern, readable, and compact.
4. Map: dominant, fresher frame/grid, readable overlay pills.
5. Results: calm compact rows, clear selected state, icon actions easy to scan.
```

Expected: the implementation is faithful enough for design sign-off. Record any intentional deviation in the final response.

- [ ] **Step 5: Run final verification**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run
```

Expected: PASS.

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs lint
```

Expected: PASS.

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs build
```

Expected: PASS.

- [ ] **Step 6: Final commit**

If Task 5 required CSS adjustments, commit them:

```bash
git add src/styles.css
git commit -m "style: tune fresh civic responsive qa"
```

If no files changed during Task 5, do not create an empty commit.

## Acceptance Checklist

- [ ] `src/styles.test.ts` passes and locks the approved palette.
- [ ] `src/components/MapView.test.tsx` passes and confirms the fresh fallback map style.
- [ ] `pnpm test:run` passes.
- [ ] `pnpm lint` passes.
- [ ] `pnpm build` passes.
- [ ] Desktop Browser/IAB QA passes after searching `Dinh Độc Lập, Quận 1, TP.HCM`.
- [ ] 375px and 320px Browser/IAB QA pass with no horizontal overflow.
- [ ] `view_image` comparison is completed for accepted concept/reference and latest implementation screenshot.
- [ ] Search, fallback data, quick filters, settings, result selection, map markers, Maps links, and directions links still work.
- [ ] `.superpowers/brainstorm/**` scratch files remain uncommitted.
