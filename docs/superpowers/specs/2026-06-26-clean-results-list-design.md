# Clean Results List Design

## Goal

Make the nearby place results easier to scan. The current result area feels busy because each item repeats the category label, distance appears as a heavy pill, and the two action buttons compete visually with the place name.

## Approved Direction

Use direction A: a professional compact list.

- Keep category grouping, but make group headers quieter.
- Remove the repeated category label inside each result card because the group header already communicates it.
- Put the place name and distance on the same top row.
- Keep the address below the name as muted supporting text.
- Convert `Mở Maps` and `Chỉ đường` into compact icon actions with accessible labels and tooltips.
- Keep selected state visible but calmer.
- Preserve all behavior: selecting a result, keyboard activation, link targets, and link clicks not selecting the card.

## Non-Goals

- No provider, map, search, or filter behavior changes.
- No new data model.
- No new dependency.
- No redesign of the whole app shell.

## Acceptance Criteria

- Result cards look less cluttered in the left results rail.
- The category label is not repeated inside each result card.
- Distance remains visible for every result.
- Result action links remain accessible by name.
- Existing ResultsPanel tests pass after updates.
- Full test, lint, build, and browser QA pass.
