# Tailwind Atlas Light Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the approved Atlas Light UI direction with Tailwind CSS while preserving the existing nearby amenities workflow.

**Architecture:** Keep the current React/Vite component tree and search/provider data flow. Add Tailwind as the primary styling layer, move component layout and visual treatment into component-level utility classes, and leave only base document styles plus fallback-map CSS variables in `src/styles.css`.

**Tech Stack:** React 18, Vite 6, TypeScript, Tailwind CSS, PostCSS, Vitest, Testing Library, lucide-react.

---

## File Structure

- Create `tailwind.config.ts`: Tailwind content config and Atlas Light design tokens.
- Create `postcss.config.cjs`: Vite/PostCSS Tailwind pipeline.
- Modify `package.json`: add Tailwind build dependencies.
- Modify `src/styles.css`: replace large custom stylesheet with Tailwind directives, base styles, reusable map classes, and fallback map variables.
- Modify `src/main.tsx`: keep importing `src/styles.css`; no behavior changes.
- Modify `src/App.tsx`: convert shell/header/summary/settings/column styling to Tailwind classes.
- Modify `src/components/SearchBar.tsx`: convert search row, input, button, and error styling to Tailwind classes.
- Modify `src/components/QuickFilters.tsx`: convert chips and refresh hint to Tailwind classes with active variants.
- Modify `src/components/SettingsPanel.tsx`: convert settings fields and category toggles to Tailwind classes.
- Modify `src/components/ResultsPanel.tsx`: convert result groups, rows, selected state, action links, and empty states to Tailwind classes.
- Modify `src/components/MapView.tsx`: update inline styles and class hooks so the fallback and Google map frame match Atlas Light.
- Modify `src/styles.test.ts`: replace old CSS custom-property assertions with Tailwind/Atlas Light contract checks.
- Modify focused component tests only where class contracts intentionally change.

Use this package command prefix in this workspace:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs
```

### Task 1: Tailwind Tooling And Style Contract

**Files:**
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `tailwind.config.ts`
- Create: `postcss.config.cjs`
- Modify: `src/styles.css`
- Modify: `src/styles.test.ts`

- [x] **Step 1: Add Tailwind dependencies**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs add -D tailwindcss@^3.4.17 postcss@^8.4.49 autoprefixer@^10.4.20
```

Expected: `package.json` and `pnpm-lock.yaml` include `tailwindcss`, `postcss`, and `autoprefixer` under dev dependencies.

- [x] **Step 2: Create Tailwind config**

Create `tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        atlas: {
          ink: '#172026',
          muted: '#65717b',
          line: '#dbe6ea',
          canvas: '#f7f9fb',
          sky: '#eaf5fb',
          teal: '#0c8b7f',
          tealDark: '#08665f',
          tealSoft: '#e6f7f4',
          coral: '#ff765e',
          blue: '#2f6fe4',
          amber: '#f2a13b',
        },
      },
      boxShadow: {
        atlas: '0 18px 46px rgba(29, 42, 53, 0.13)',
        'atlas-soft': '0 12px 32px rgba(29, 42, 53, 0.08)',
      },
      borderRadius: {
        atlas: '14px',
        'atlas-lg': '18px',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [x] **Step 3: Create PostCSS config**

Create `postcss.config.cjs`:

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [x] **Step 4: Replace global CSS with Tailwind entry and base layer**

Replace `src/styles.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    color: #172026;
    background: #f7f9fb;
    font-family:
      Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    --atlas-ink: #172026;
    --atlas-muted: #65717b;
    --atlas-line: #dbe6ea;
    --atlas-canvas: #f7f9fb;
    --atlas-sky: #eaf5fb;
    --atlas-teal: #0c8b7f;
    --atlas-teal-dark: #08665f;
    --atlas-teal-soft: #e6f7f4;
    --atlas-coral: #ff765e;
    --atlas-blue: #2f6fe4;
    --atlas-amber: #f2a13b;
    --school: #2f6fe4;
    --market: #0c8b7f;
    --hospital: #ef4444;
    --park: #f2a13b;
    --food: #7c3aed;
  }

  * {
    box-sizing: border-box;
  }

  html {
    background: var(--atlas-canvas);
  }

  body {
    margin: 0;
    min-width: 320px;
    min-height: 100vh;
    background:
      radial-gradient(circle at 12% -8%, rgba(12, 139, 127, 0.16), transparent 30%),
      radial-gradient(circle at 90% 0%, rgba(255, 118, 94, 0.14), transparent 26%),
      linear-gradient(180deg, #fbfdff 0%, var(--atlas-canvas) 100%);
    color: var(--atlas-ink);
  }

  button,
  input,
  select {
    font: inherit;
  }

  button {
    color: inherit;
  }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  a:focus-visible {
    outline: 3px solid rgba(12, 139, 127, 0.26);
    outline-offset: 2px;
  }

  a {
    color: inherit;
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

  .atlas-map-grid {
    background:
      linear-gradient(90deg, rgba(12, 139, 127, 0.12) 1px, transparent 1px),
      linear-gradient(rgba(47, 111, 228, 0.08) 1px, transparent 1px),
      linear-gradient(135deg, #eaf8f7, #f7fbff);
    background-size: 36px 36px, 36px 36px, 100% 100%;
  }
}
```

- [x] **Step 5: Update style contract test**

Replace `src/styles.test.ts` with:

```ts
// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
const tailwindConfig = readFileSync(new URL('../tailwind.config.ts', import.meta.url), 'utf8');

describe('Atlas Light Tailwind styling contract', () => {
  it('uses Tailwind as the primary styling layer', () => {
    expect(css).toContain('@tailwind base;');
    expect(css).toContain('@tailwind components;');
    expect(css).toContain('@tailwind utilities;');
  });

  it('defines the approved Atlas Light palette', () => {
    expect(tailwindConfig).toContain("ink: '#172026'");
    expect(tailwindConfig).toContain("canvas: '#f7f9fb'");
    expect(tailwindConfig).toContain("sky: '#eaf5fb'");
    expect(tailwindConfig).toContain("teal: '#0c8b7f'");
    expect(tailwindConfig).toContain("coral: '#ff765e'");
    expect(tailwindConfig).toContain("blue: '#2f6fe4'");
  });

  it('keeps only minimal global component CSS for map and accessibility utilities', () => {
    expect(css).toContain('.sr-only');
    expect(css).toContain('.atlas-map-grid');
    expect(css).not.toContain('.app-shell');
    expect(css).not.toContain('.result-card');
    expect(css).not.toContain('.quick-chip');
  });
});
```

- [x] **Step 6: Run the style contract test**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/styles.test.ts
```

Expected: PASS.

- [x] **Step 7: Commit tooling and style foundation**

Run:

```bash
git add package.json pnpm-lock.yaml tailwind.config.ts postcss.config.cjs src/styles.css src/styles.test.ts
git commit -m "style: add tailwind atlas light foundation"
```

### Task 2: App Shell, Search, Filters, And Settings

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/SearchBar.tsx`
- Modify: `src/components/QuickFilters.tsx`
- Modify: `src/components/SettingsPanel.tsx`
- Modify: `src/components/SearchBar.test.tsx`
- Modify: `src/components/QuickFilters.test.tsx`
- Modify: `src/components/SettingsPanel.test.tsx`

- [x] **Step 1: Add a tiny class helper where components need state variants**

In `src/components/QuickFilters.tsx`, keep the existing `classNames` helper:

```ts
function classNames(...names: Array<string | false>) {
  return names.filter(Boolean).join(' ');
}
```

In other files, add the same helper only when conditional class lists become hard to read. Do not create a new dependency.

- [x] **Step 2: Convert `App.tsx` shell classes**

Replace the top-level shell and section class names with Tailwind utilities:

```tsx
<main className="grid min-h-screen grid-cols-1 gap-4 p-3 text-atlas-ink md:grid-cols-[minmax(360px,420px)_minmax(0,1fr)] md:grid-rows-[auto_minmax(0,1fr)] md:p-4">
  <section className="relative z-10 grid min-w-0 content-start gap-3 md:col-start-1 md:row-start-1" aria-labelledby="app-title">
```

Use Tailwind classes for the header:

```tsx
<header className="flex min-h-11 items-center justify-between gap-3">
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="grid size-9 shrink-0 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-teal shadow-atlas-soft">
      <MapPin size={21} aria-hidden="true" />
    </span>
    <h1 id="app-title" className="m-0 text-[1.32rem] font-black leading-[1.05] tracking-normal text-atlas-ink">
      Tiện ích quanh địa điểm
    </h1>
  </div>
```

Use this settings button class:

```tsx
className="grid size-10 shrink-0 place-items-center rounded-atlas border border-atlas-line bg-white/90 text-atlas-muted shadow-atlas-soft transition hover:border-atlas-teal hover:bg-atlas-tealSoft hover:text-atlas-tealDark"
```

Style the settings wrapper and notice:

```tsx
<div className="relative">
  {settingsOpen ? (
    <div id="settings-panel-content" className="rounded-atlas-lg border border-atlas-line bg-white/95 p-3 shadow-atlas backdrop-blur md:absolute md:left-0 md:top-0 md:z-30 md:w-full">
      <SettingsPanel settings={searchState.settings} onChange={searchState.updateSettings} />
    </div>
  ) : null}
</div>

<div className="rounded-atlas border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold leading-5 text-amber-900" role="status">
  {searchState.notice}
</div>
```

Set map and results columns:

```tsx
<section className="min-w-0 md:sticky md:top-4 md:col-start-2 md:row-span-2 md:row-start-1 md:h-[calc(100vh-2rem)] md:min-h-[520px]" aria-label="Bản đồ và vị trí">

<section className="min-w-0 overflow-auto pr-0 md:col-start-1 md:row-start-2 md:min-h-0 md:pr-0">
```

Use this summary strip:

```tsx
<div className="mb-3 flex items-center justify-between gap-3 rounded-atlas border border-atlas-line bg-white/80 px-3 py-2 text-sm font-extrabold text-atlas-ink shadow-atlas-soft">
```

Expected: `App.tsx` no longer uses `app-shell`, `control-column`, `map-column`, `results-column`, `app-header`, `brand-lockup`, `settings-icon-button`, `settings-collapsible`, `settings-panel-content`, `notice-banner`, `result-summary-strip`, or `summary-pill` class names.

- [x] **Step 3: Convert `SearchBar.tsx` to Tailwind**

Use this form, input, button, and error styling:

```tsx
<form className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2" ...>

className="h-11 min-w-0 rounded-atlas border border-atlas-line bg-white/95 px-3 text-[0.96rem] text-atlas-ink shadow-atlas-soft outline-none transition placeholder:text-atlas-muted disabled:cursor-not-allowed disabled:opacity-70 aria-[invalid=true]:border-red-500"

className="h-11 min-w-16 rounded-atlas bg-atlas-ink px-4 text-[0.95rem] font-black leading-none text-white shadow-atlas-soft transition hover:bg-atlas-tealDark disabled:cursor-not-allowed disabled:opacity-70"

className="col-span-full -mt-0.5 text-sm font-semibold leading-5 text-red-700"
```

Expected: the button stays on the same row as the input at 320px.

- [x] **Step 4: Convert `QuickFilters.tsx` to Tailwind**

Use a white translucent surface:

```tsx
<section className="grid gap-2.5 rounded-atlas-lg border border-atlas-line bg-white/80 p-3 shadow-atlas-soft backdrop-blur" aria-label="Filter nhanh">
```

Use chip classes with conditional state:

```ts
const baseChip =
  'rounded-full border px-3 py-2 text-xs font-extrabold leading-none transition focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal-200';
const inactiveChip = 'border-atlas-line bg-white text-atlas-muted hover:border-atlas-teal hover:text-atlas-ink';
const activeChip = 'border-atlas-teal bg-atlas-tealSoft text-atlas-tealDark shadow-atlas-soft';
```

Use the helper:

```tsx
className={classNames(baseChip, allCategoriesEnabled ? activeChip : inactiveChip)}
```

Use radius chips:

```tsx
className={classNames(
  'rounded-atlas border px-3 py-2 text-xs font-black leading-none transition',
  isActive ? 'border-atlas-ink bg-atlas-ink text-white' : 'border-atlas-line bg-white text-atlas-muted hover:text-atlas-ink',
)}
```

Expected: quick filters retain `aria-pressed` behavior and update settings.

- [x] **Step 5: Convert `SettingsPanel.tsx` to Tailwind**

Use:

```tsx
<section className="grid gap-3" aria-label="Cài đặt tìm kiếm">
```

Each select label:

```tsx
<label className="grid gap-1.5 text-sm font-bold text-atlas-ink">
  <span className="text-xs font-black uppercase tracking-[0.08em] text-atlas-muted">Bán kính</span>
  <select className="h-10 rounded-atlas border border-atlas-line bg-white px-3 text-sm font-bold text-atlas-ink shadow-atlas-soft">
```

Category toggles:

```tsx
<div className="grid gap-2 sm:grid-cols-2">
  <label key={category} className="flex min-w-0 items-center gap-2 rounded-atlas border border-atlas-line bg-atlas-canvas px-3 py-2 text-sm font-bold text-atlas-ink">
```

Expected: settings remains keyboard accessible through native inputs.

- [x] **Step 6: Run focused component tests**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/components/SearchBar.test.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx src/App.test.tsx
```

Expected: PASS.

- [x] **Step 7: Commit shell and controls**

Run:

```bash
git add src/App.tsx src/components/SearchBar.tsx src/components/QuickFilters.tsx src/components/SettingsPanel.tsx src/components/SearchBar.test.tsx src/components/QuickFilters.test.tsx src/components/SettingsPanel.test.tsx
git commit -m "style: rebuild controls with tailwind atlas light"
```

### Task 3: Results Panel And Map View

**Files:**
- Modify: `src/components/ResultsPanel.tsx`
- Modify: `src/components/MapView.tsx`
- Modify: `src/components/ResultsPanel.test.tsx`
- Modify: `src/components/MapView.test.tsx`

- [x] **Step 1: Convert `ResultsPanel.tsx` to Tailwind**

Use this panel structure:

```tsx
<section className="grid gap-3" aria-label="Kết quả gần địa điểm">
```

Group wrapper:

```tsx
<div className="rounded-atlas-lg border border-atlas-line bg-white/86 p-3 shadow-atlas-soft" key={category}>
```

Group heading:

```tsx
<h2 className="mb-2 flex items-center gap-2 text-sm font-black text-atlas-ink">
  <span className="size-2.5 rounded-full" style={{ background: AMENITY_COLORS[category] }} />
```

Result row:

```tsx
<article
  className={`group flex items-start gap-2.5 border-t border-atlas-line py-3 first:border-t-0 ${
    selectedPlaceId === place.id ? 'rounded-atlas bg-atlas-tealSoft px-2 ring-1 ring-atlas-teal/30' : ''
  }`}
  key={place.id}
>
```

Place button:

```tsx
className="block w-full text-left text-[0.95rem] font-black leading-5 text-atlas-ink transition hover:text-atlas-tealDark"
```

Distance:

```tsx
<strong className="shrink-0 rounded-full bg-atlas-canvas px-2 py-1 text-xs font-black text-atlas-tealDark">
```

Actions:

```tsx
className="grid size-8 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
```

Expected: keep `aria-label`, `aria-pressed`, action links, and no repeated category labels inside cards.

- [x] **Step 2: Update result tests for Tailwind class contracts**

In `src/components/ResultsPanel.test.tsx`, replace class-specific expectations like `.result-card-main`, `.result-card-heading-row`, `.result-distance`, and `.result-action-link` with behavioral assertions:

```ts
expect(card).toHaveTextContent('Nhà hàng Ngon');
expect(card).toHaveTextContent('520 m');
expect(selectButton).toHaveAttribute('aria-pressed', 'true');
expect(within(card).getByRole('link', { name: 'Mở Maps' })).toHaveAttribute('href', place.mapsUrl);
expect(within(card).getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute('href', place.directionsUrl);
expect(within(card).queryByText('Nhà hàng, quán ăn')).not.toBeInTheDocument();
```

Expected: tests verify behavior and accessibility instead of old CSS class names.

- [x] **Step 3: Update `MapView.tsx` frame styles**

Set shared panel style:

```ts
const panelStyle: CSSProperties = {
  position: 'relative',
  minHeight: 360,
  overflow: 'hidden',
  border: '1px solid #dbe6ea',
  borderRadius: 18,
  background: '#f7f9fb',
  boxShadow: '0 18px 46px rgba(29, 42, 53, 0.13)',
};
```

Set fallback background:

```ts
const fallbackPanelStyle: CSSProperties = {
  ...panelStyle,
  background:
    'linear-gradient(90deg, rgba(12, 139, 127, 0.12) 1px, transparent 1px), linear-gradient(rgba(47, 111, 228, 0.08) 1px, transparent 1px), linear-gradient(135deg, #eaf8f7, #f7fbff)',
  backgroundSize: '36px 36px, 36px 36px, 100% 100%',
};
```

Set center marker:

```ts
const centerMarkerStyle: CSSProperties = {
  position: 'absolute',
  left: '50%',
  top: '50%',
  width: 18,
  height: 18,
  borderRadius: '50%',
  background: '#172026',
  border: '3px solid #ffffff',
  boxShadow: '0 10px 24px rgba(23, 32, 38, 0.24)',
  transform: 'translate(-50%, -50%)',
};
```

For fallback marker buttons, use Tailwind class names for the visible button where possible:

```tsx
className="absolute z-[1] grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white shadow-atlas transition hover:scale-110"
```

Expected: fallback marker top clamp remains at `18%` to avoid map chrome overlap.

- [x] **Step 4: Update map tests for Atlas Light values**

In `src/components/MapView.test.tsx`, update the fallback palette assertion:

```ts
expect(fallbackMap).toHaveStyle({ borderRadius: '18px', backgroundSize: '36px 36px, 36px 36px, 100% 100%' });
expect(fallbackBackground).toContain('#f7fbff');
expect(fallbackBackground).toContain('rgba(12, 139, 127, 0.12)');
expect(fallbackBackground).toContain('rgba(47, 111, 228, 0.08)');
```

Expected: fallback palette test passes with Atlas Light map treatment.

- [x] **Step 5: Run results and map tests**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run src/components/ResultsPanel.test.tsx src/components/MapView.test.tsx
```

Expected: PASS.

- [x] **Step 6: Commit results and map**

Run:

```bash
git add src/components/ResultsPanel.tsx src/components/MapView.tsx src/components/ResultsPanel.test.tsx src/components/MapView.test.tsx
git commit -m "style: polish results and map with atlas light"
```

### Task 4: Full Verification And Browser QA

**Files:**
- Modify only if tests or browser QA reveal a specific issue.

- [x] **Step 1: Run full automated verification**

Run:

```bash
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs test:run
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs lint
/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs build
```

Expected: all commands PASS.

- [x] **Step 2: Start the local app**

Run:

```bash
PATH=/Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node /Users/taiph/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.mjs dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL such as `http://localhost:5173/`.

- [x] **Step 3: Browser QA desktop**

Open the local URL in the in-app browser and verify:

```text
The first screen has a bright Atlas Light shell.
Search input and Tìm button are on one row.
Gear icon opens settings.
Quick filters are directly below search.
Map is dominant on desktop.
Results are clean rows, not visually noisy cards.
```

Search:

```text
Dinh Độc Lập, Quận 1, TP.HCM
```

Expected: sample notice, map chrome, markers, and results appear.

- [x] **Step 4: Browser QA interactions**

Verify:

```text
Clicking category quick filters changes visible result groups and map markers.
Changing radius filter updates the summary and visible markers.
Clicking a result selects the matching map marker.
Clicking fallback map marker selects the result.
Settings opens and closes without shifting the desktop map.
External links keep accessible names "Mở Maps" and "Chỉ đường".
```

- [x] **Step 5: Browser QA mobile**

Set browser viewport to 375px and 320px widths. Verify:

```text
No horizontal overflow.
Header, search, and quick filters appear first.
Search input and Tìm button stay on the same row.
Map appears before results.
Settings panel is full-width and usable.
Result text does not overlap action buttons.
```

- [x] **Step 6: Final commit if QA fixes were needed**

If Task 4 required fixes, run:

```bash
git add src package.json pnpm-lock.yaml tailwind.config.ts postcss.config.cjs
git commit -m "fix: refine atlas light responsive qa"
```

Expected: only create this commit when actual QA fixes were made.

## Self-Review

- Spec coverage: Tailwind setup, Atlas Light palette, layout, search row, quick filters, settings icon flow, result clarity, fallback map, no provider changes, tests, and browser QA are covered.
- Placeholder scan: no `TODO`, `TBD`, or deferred implementation steps remain.
- Type consistency: existing React props and domain types stay unchanged; class helpers use the existing `Array<string | false>` signature.
