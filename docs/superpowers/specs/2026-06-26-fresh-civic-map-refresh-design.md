# Fresh Civic Map Refresh Design

## Goal

Refresh the nearby amenities MVP with a brighter, more modern visual style and small UX improvements that make the core workflow easier:

1. Enter an address.
2. Search nearby amenities.
3. Adjust quick filters.
4. Read results.
5. Use map context and directions links.

The approved visual direction is **Fresh Civic Map**: mint, teal, sky-blue, and clean white surfaces. The app should feel newer, lighter, and easier to operate without becoming a marketing page.

## Current Context

The app already has the right functional structure:

- A compact command column with title, search, quick filters, settings, notice, and results.
- A dominant map column.
- A simplified results list with compact action icons.
- Settings behind the icon.
- Browser-tested responsive behavior at desktop and 320px mobile.

This refresh should build on that structure instead of replacing it.

## Visual Direction

### Palette

Use a brighter civic-map palette:

- Page background: mint-to-sky wash, close to `#f5fffb`, `#e8f6ff`, and `#eef9f3`.
- Primary action: modern teal around `#0f8a7c`.
- Primary dark/text accent: deep civic blue-green around `#15333b`.
- Secondary surfaces: white with subtle mint/sky borders.
- Muted text: cool slate-green-gray, not warm gray.
- Category colors stay distinct for recognition:
  - School blue.
  - Market green.
  - Hospital red.
  - Park amber.
  - Food purple.

Avoid returning to a mostly blue-gray interface. Also avoid a one-note teal UI: category colors should remain visibly distinct.

### Surfaces And Shape

- Keep the map as the visual anchor.
- Use clean white and translucent-mint surfaces.
- Keep border radius restrained around 8-12px for controls and list items.
- The map frame can be slightly more expressive, around 18-20px, because it is the main canvas.
- Reduce heavy shadows; use light elevation only to separate interactive surfaces.

### Typography

- Keep the current system sans-serif stack.
- Use compact, readable UI typography.
- Do not use viewport-width font scaling.
- Keep letter spacing at `0` except tiny uppercase utility labels if already needed.

## UX Improvements

### Search

- Make the address input and `Tìm` button more visually prominent.
- Keep the search row on one line down to 320px.
- Use teal as the primary action color so users immediately see where to start.

### Quick Filters

- Keep quick filters directly below search.
- Make chips lighter, less boxed-in, and easier to scan.
- Active chips should be visually clear without becoming too loud.
- Radius chips should feel related to category chips but still distinct.
- The refresh hint should remain visible when provider-backed criteria need a new search.

### Settings

- Settings remains behind the icon only.
- Desktop settings should read as a polished popover/control surface.
- Mobile settings should remain a full-width panel that fits the viewport and does not permanently block the search row.

### Results

- Preserve the newly simplified result list direction.
- Do not reintroduce repeated category labels inside result cards.
- Keep each result readable in this order:
  - Place name.
  - Distance.
  - Address.
  - Compact icon actions.
- Selected state should be clear but calm.
- Action icons must keep accessible labels and browser tooltips.

### Map

- Make fallback map background feel fresher with a lighter mint/sky grid.
- Keep map label and count/radius pills as overlay chrome.
- Ensure marker colors remain strong and readable.
- Do not change Google Maps provider behavior.

## Component Scope

Expected implementation scope:

- `src/styles.css`: primary work for palette, spacing, surfaces, shadows, chips, buttons, settings panel, result list, and map frame.
- `src/components/MapView.tsx`: only if small markup/class adjustments are needed to support styling. No provider logic changes.
- Existing tests may be updated only if accessible labels or intentional class contracts change.

No new runtime dependency is required.

## Responsive Requirements

Desktop:

- Left rail stays compact and efficient.
- Map remains dominant and sticky.
- Settings popover does not move the map.
- Result list remains scannable without heavy card clutter.

Mobile:

- Header, search, and quick filters remain first.
- Map appears before results.
- Search input and `Tìm` stay on one row at 320px.
- Chips wrap cleanly.
- No horizontal overflow at 375px or 320px.

## Testing And QA

Automated verification:

- `pnpm test:run`
- `pnpm lint`
- `pnpm build`

Browser QA:

- Load the app at the local dev URL.
- Confirm first screen is not blank and has no framework overlay.
- Search `Dinh Độc Lập, Quận 1, TP.HCM`.
- Confirm sample-data notice, results, and map chrome appear.
- Confirm quick filter interaction still keeps results and map markers in sync.
- Confirm settings opens/closes without shifting the desktop map.
- Check desktop, 375px, and 320px widths for horizontal overflow and search-row stability.

## Non-Goals

- No new provider, backend, saved places, accounts, or routing features.
- No redesign of data fetching.
- No dark mode in this pass.
- No marketing landing page.
- No new map library or visualization dependency.

## Acceptance Criteria

- The app visibly follows the Fresh Civic Map direction.
- Users can identify search, filters, settings, results, and map actions faster.
- The UI feels brighter and newer while preserving the existing map-console workflow.
- Existing search, fallback data, quick filters, result selection, map marker sync, and directions links continue working.
- Automated verification and browser QA pass.
