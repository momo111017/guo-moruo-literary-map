# Literary Map Redesign V2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the current literary-map first screen as a faithful interactive version of the approved 1586×992 reference while preserving verified content and responsive behavior.

**Architecture:** Keep the existing React reducer and frozen content. Replace the three-column hero with a full-bleed map canvas, overlay title and location cards, and move the six period controls into a bottom control deck. Render accurate SVG geography above a generated ink-wash background; route visibility is derived from period order.

**Tech Stack:** React 19, TypeScript 7, Vite 8, d3-geo, TopoJSON, Vitest, React Testing Library, Playwright, CSS, built-in ImageGen.

## Global Constraints

- Follow `docs/superpowers/specs/2026-08-15-literary-map-redesign-v2-design.md`.
- Use `docs/superpowers/specs/assets/literary-map-redesign-v2-reference.png` as the visual truth.
- Do not alter frozen historical content or introduce runtime map APIs.
- All visible Chinese UI text uses the Songti font stack.
- Earlier period routes are dashed, current period routes are solid, later period routes are absent.
- Preserve keyboard access, reduced motion, desktop/tablet/mobile layouts, tests, and a buildable static app.

---

### Task 1: Add route-era semantics

**Files:**
- Create: `src/geo/route-visibility.ts`
- Create: `src/geo/route-visibility.test.ts`
- Modify: `src/components/LiteraryMap.tsx`

**Interfaces:**
- Produces: `getRouteEra(routePeriodId: string, activePeriodId: string, orderedPeriodIds: string[]): 'past' | 'current' | 'future'`.
- `LiteraryMap` consumes `periodIdsInOrder: string[]` and assigns route classes from `getRouteEra`.

- [ ] **Step 1: Write the failing route-era test**

```ts
expect(getRouteEra('p1', 'p2', ['p1', 'p2', 'p3'])).toBe('past');
expect(getRouteEra('p2', 'p2', ['p1', 'p2', 'p3'])).toBe('current');
expect(getRouteEra('p3', 'p2', ['p1', 'p2', 'p3'])).toBe('future');
expect(() => getRouteEra('missing', 'p2', ['p1', 'p2'])).toThrow();
```

- [ ] **Step 2: Run `pnpm test -- src/geo/route-visibility.test.ts` and confirm it fails because the module is absent.**

- [ ] **Step 3: Implement the pure helper**

```ts
export type RouteEra = 'past' | 'current' | 'future';

export function getRouteEra(routePeriodId: string, activePeriodId: string, orderedPeriodIds: string[]): RouteEra {
  const routeIndex = orderedPeriodIds.indexOf(routePeriodId);
  const activeIndex = orderedPeriodIds.indexOf(activePeriodId);
  if (routeIndex < 0 || activeIndex < 0) throw new Error('Unknown period id');
  if (routeIndex < activeIndex) return 'past';
  if (routeIndex > activeIndex) return 'future';
  return 'current';
}
```

- [ ] **Step 4: Render no SVG path for future routes, one dashed path for past routes, and one solid path for current routes. Remove the grid and year-progress overlay.**

- [ ] **Step 5: Run the focused test, then the complete test suite.**

---

### Task 2: Build the full-bleed map composition

**Files:**
- Create: `public/media/east-asia-ink-map-background-v1.png`
- Modify: `src/App.tsx`
- Modify: `src/components/LiteraryMap.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- `App` passes `content.periods.map(period => period.id)` to `LiteraryMap`.
- `.hero-map` owns the full-bleed background; `.intro-card`, `.location-panel`, and `.control-deck` are overlays.

- [ ] **Step 1: Generate a text-free, route-free East Asia ink-wash background matching the approved reference, inspect it, and save it to `public/media/east-asia-ink-map-background-v1.png`.**

- [ ] **Step 2: Remove the brand button and the “人生阶段” navigation button. Center the remaining three navigation items and retain the university credit.**

- [ ] **Step 3: Replace `.intro-rail` with `.intro-card`; keep the title, subtitle, explanatory line, and primary action inside it. Move period controls out of the left column.**

- [ ] **Step 4: Make `.hero-map` a positioned full-width canvas, place `.map-column` edge-to-edge, overlay `.intro-card` at upper left and `.location-panel` at upper right, and reserve the bottom control-deck height.**

- [ ] **Step 5: Increase default projection scale and make reset return to the enlarged view. Keep the SVG geography aligned with the background at all supported desktop widths.**

---

### Task 3: Recompose periods and timeline into the bottom control deck

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/Timeline.tsx`
- Modify: `src/components/Timeline.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- `Timeline` gains `periods`, `activePeriodId`, and `onSelectPeriod` props.
- The existing `onSelect` and `onTogglePlay` interfaces remain unchanged.

- [ ] **Step 1: Extend the Timeline test to assert six period buttons, the active period state, and `onSelectPeriod(period.id)` on click.**

- [ ] **Step 2: Run `pnpm test -- src/components/Timeline.test.tsx` and confirm the new assertions fail.**

- [ ] **Step 3: Render a `.timeline__periods` row above the event row. Use `aria-pressed` on period buttons and omit an “全部路线” button.**

- [ ] **Step 4: Style the control deck as a two-row warm-paper surface. Give play and explore controls filled vermilion surfaces, 9–12 px radii, substantial padding, hover, active, focus, and reduced-motion states.**

- [ ] **Step 5: Run Timeline tests and the complete suite.**

---

### Task 4: Finish typography, sections, and responsive behavior

**Files:**
- Modify: `src/styles.css`
- Modify: `src/components/About.tsx`
- Modify: `src/components/Archive.tsx`

**Interfaces:**
- Existing section IDs and navigation behavior remain stable.

- [ ] **Step 1: Set the root, buttons, labels, metadata, and timeline text to the shared Songti stack; remove remaining sans-serif and monospace declarations from visible UI.**

- [ ] **Step 2: Give `#archive` and `#about` sticky-header-safe scroll margins. Set `.about-section` to `min-height: calc(100vh - 64px)` and vertically center its content.**

- [ ] **Step 3: Recompose 768–1023 px so the map remains primary and the location panel overlays from the right. Recompose ≤767 px with a compact title, horizontal period controls, usable timeline, and bottom location drawer.**

- [ ] **Step 4: Verify no horizontal overflow at 375, 768, 1440, 1586, and 1920 widths and that all touch controls are at least 44 px.**

---

### Task 5: Browser comparison and final QA

**Files:**
- Modify: `design-qa.md`
- Create: `qa-redesign-1586x992.png`
- Create: `qa-redesign-1440x900.png`
- Create: `qa-redesign-768x1024.png`
- Create: `qa-redesign-375x812.png`
- Create: `qa-redesign-comparison.png`

**Interfaces:**
- The running app remains available at `http://127.0.0.1:4173/`.

- [ ] **Step 1: Run `pnpm test` and `pnpm build`; require zero failures.**

- [ ] **Step 2: Open the app in the in-app browser, capture 1586×992 in the initial 1892 state, and test navigation, period switching, year switching, play/pause, map zoom, location open/close, and About scroll alignment.**

- [ ] **Step 3: Put the reference and implementation screenshots into one same-height comparison image and inspect the five required fidelity surfaces: typography, spacing, colors, imagery, and copy.**

- [ ] **Step 4: Fix every P0/P1/P2 finding, recapture the same state, and repeat comparison.**

- [ ] **Step 5: Capture tablet and mobile evidence, check console errors, and write `design-qa.md` with `final result: passed`.**

- [ ] **Step 6: Commit the verified redesign without publishing or deploying.**
