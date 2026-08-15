# Map Coordinate, Navigation, and Playback Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make map points share one fixed coordinate plane with the watercolor map, keep the header indicator synchronized with the active section, and let playback continue across period boundaries.

**Architecture:** Replace the independent geographic projection and CSS background crop with one SVG image coordinate system. Keep playback progression in the existing reducer, and isolate section-selection rules from DOM observation so they can be tested independently.

**Tech Stack:** React 19, TypeScript, SVG, Vitest, Testing Library, Vite.

## Global Constraints

- The visible map asset remains `/media/east-asia-ink-map-background-v1.png`.
- The map coordinate plane is exactly `1586 × 992` and uses `xMidYMid slice` at every viewport.
- The user cannot zoom, drag, pan, or reset the map.
- Playback pauses only after the last 1978 event.
- Header buttons expose exactly one `aria-current="page"` value.

---

### Task 1: Fixed image-coordinate map

**Files:**
- Create: `src/geo/image-map-points.ts`
- Create: `src/geo/image-map-points.test.ts`
- Modify: `src/components/LiteraryMap.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Produces: `IMAGE_MAP_WIDTH`, `IMAGE_MAP_HEIGHT`, and `getImageMapPoint(locationId): readonly [number, number] | null`.
- Consumes: location IDs from `src/content/content.ts` and the existing route/location component props.

- [ ] **Step 1: Write the failing coordinate test**

```ts
import { describe, expect, it } from 'vitest';
import { content } from '../content/content';
import { IMAGE_MAP_HEIGHT, IMAGE_MAP_WIDTH, getImageMapPoint } from './image-map-points';

describe('fixed image map points', () => {
  it('covers every location inside the image plane', () => {
    for (const location of content.locations) {
      const point = getImageMapPoint(location.id);
      expect(point, location.id).not.toBeNull();
      expect(point![0]).toBeGreaterThanOrEqual(0);
      expect(point![0]).toBeLessThanOrEqual(IMAGE_MAP_WIDTH);
      expect(point![1]).toBeGreaterThanOrEqual(0);
      expect(point![1]).toBeLessThanOrEqual(IMAGE_MAP_HEIGHT);
    }
  });
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `pnpm test -- src/geo/image-map-points.test.ts`

Expected: FAIL because `image-map-points.ts` does not exist.

- [ ] **Step 3: Add the fixed coordinate table**

```ts
export const IMAGE_MAP_WIDTH = 1586;
export const IMAGE_MAP_HEIGHT = 992;

const points = {
  'leshan-shawan': [570, 548],
  chengdu: [586, 514],
  chongqing: [665, 548],
  wuhan: [805, 535],
  nanchang: [850, 575],
  guangzhou: [815, 681],
  shanghai: [985, 505],
  beijing: [940, 292],
  fukuoka: [1135, 457],
  okayama: [1210, 414],
  ichikawa: [1322, 348],
} as const;

export function getImageMapPoint(locationId: string): readonly [number, number] | null {
  return points[locationId as keyof typeof points] ?? null;
}
```

- [ ] **Step 4: Replace the projected map in `LiteraryMap`**

Remove D3 projection, `view` state, wheel handlers, pointer handlers, transformed `<g>`, land path, and `.map-tools`. Render the asset inside the SVG:

```tsx
const projected = useMemo(() => new Map(locations.map((location) => [
  location.id,
  getImageMapPoint(location.id),
])), [locations]);

<svg
  className="literary-map"
  viewBox={`0 0 ${IMAGE_MAP_WIDTH} ${IMAGE_MAP_HEIGHT}`}
  preserveAspectRatio="xMidYMid slice"
  role="img"
  aria-label={`郭沫若文学行旅地图，当前年份 ${year}`}
>
  <image
    href="/media/east-asia-ink-map-background-v1.png"
    width={IMAGE_MAP_WIDTH}
    height={IMAGE_MAP_HEIGHT}
    preserveAspectRatio="xMidYMid slice"
  />
  <g className="map-routes" aria-hidden="true">
    {routes.map((route) => {
      const from = projected.get(route.fromId);
      const to = projected.get(route.toId);
      if (!from || !to) return null;
      const midX = (from[0] + to[0]) / 2;
      const midY = (from[1] + to[1]) / 2 - Math.min(42, Math.abs(to[0] - from[0]) * 0.1);
      const era = getRouteEra(route.periodId, activePeriodId, periodIdsInOrder);
      if (era === 'future') return null;
      return <path key={route.id} className={`route-line route-line--${era}`} d={`M ${from[0]} ${from[1]} Q ${midX} ${midY} ${to[0]} ${to[1]}`} />;
    })}
  </g>
  <g className="map-locations">
    {orderedLocations.map((location) => {
      const point = projected.get(location.id);
      if (!point) return null;
      const selected = location.id === selectedLocationId;
      const direct = currentLocationIds.includes(location.id);
      const visiting = location.visits.some((visit) => year >= visit.startYear && year <= visit.endYear);
      const dimmed = periodFilterId && !location.periodIds.includes(periodFilterId);
      const showLabel = selected || direct || visiting || location.periodIds.includes(activePeriodId);
      const labelPlacement = getMapLabelPlacement(location.id);
      return (
        <g
          key={location.id}
          role="button"
          tabIndex={0}
          aria-label={`${location.name}，${location.visits.map((visit) => `${visit.startYear}至${visit.endYear}年`).join('、')}`}
          aria-pressed={selected}
          className={`map-location${selected ? ' is-selected' : ''}${direct ? ' is-direct' : ''}${visiting ? ' is-visiting' : ''}${dimmed ? ' is-dimmed' : ''}`}
          transform={`translate(${point[0]} ${point[1]})`}
          onClick={() => onSelectLocation(location.id)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onSelectLocation(location.id);
            }
          }}
        >
          <circle className="location-hit" r="22" />
          <circle className="location-halo" r="14" />
          <circle className="location-dot" r={selected ? 7 : 5.5} />
          {showLabel && <text x={labelPlacement.x} y={labelPlacement.y} textAnchor={labelPlacement.anchor}>{getMapPlaceLabel(location.name)}</text>}
        </g>
      );
    })}
  </g>
</svg>
```

- [ ] **Step 5: Remove independent CSS cropping and zoom affordances**

Set `.map-stage` to the paper fallback only, set `.literary-map` to a default cursor and `touch-action: auto`, and delete `.map-tools` plus responsive overrides.

- [ ] **Step 6: Run the focused and full test suites**

Run: `pnpm test -- src/geo/image-map-points.test.ts`

Expected: PASS.

Run: `pnpm test`

Expected: all tests pass.

### Task 2: Continuous playback across stages

**Files:**
- Modify: `src/app/app-state.test.ts`
- Modify: `src/app/app-state.ts`

**Interfaces:**
- Consumes: existing `next-event` action and ordered `content.timelineEvents`.
- Produces: `next-event` advances globally and keeps `isPlaying: true` until the final event.

- [ ] **Step 1: Replace the obsolete range-stop test with a cross-stage regression**

```ts
it('continues playback across the selected period boundary', () => {
  const state = {
    currentEventId: 'event-1942',
    periodFilterId: 'wartime',
    selectedLocationId: 'chongqing',
    isPlaying: true,
  };
  const next = appReducer(state, { type: 'next-event' }, content);
  expect(next.currentEventId).toBe('event-1949');
  expect(next.periodFilterId).toBeNull();
  expect(next.isPlaying).toBe(true);
});

it('stops only after the final event', () => {
  const state = {
    currentEventId: 'event-1978',
    periodFilterId: 'new-china',
    selectedLocationId: 'beijing',
    isPlaying: true,
  };
  expect(appReducer(state, { type: 'next-event' }, content).isPlaying).toBe(false);
});
```

- [ ] **Step 2: Run the test and confirm the boundary assertion fails**

Run: `pnpm test -- src/app/app-state.test.ts`

Expected: FAIL because the reducer still filters `allowed` events by `periodFilterId`.

- [ ] **Step 3: Advance over the global event list**

Replace `allowed` and `allowedIndex` with:

```ts
const currentIndex = events.findIndex((event) => event.id === state.currentEventId);
const next = events[currentIndex + 1];
if (!next || currentIndex === -1) return { ...state, isPlaying: false };
return moveToEvent(next, true);
```

- [ ] **Step 4: Run the reducer and full suites**

Run: `pnpm test -- src/app/app-state.test.ts && pnpm test`

Expected: all tests pass.

### Task 3: Header indicator synchronization

**Files:**
- Create: `src/app/section-navigation.ts`
- Create: `src/app/section-navigation.test.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: `SectionId = 'map' | 'archive' | 'about'` and `chooseObservedSection(entries, lockedTarget)`.
- Consumes: section intersection ratios and an optional click-navigation lock.

- [ ] **Step 1: Write pure selection-rule tests**

```ts
it('keeps a clicked target locked during smooth scrolling', () => {
  expect(chooseObservedSection([{ id: 'map', ratio: 0.8 }], 'about')).toBe('about');
});

it('chooses the most visible section when unlocked', () => {
  expect(chooseObservedSection([
    { id: 'map', ratio: 0.1 },
    { id: 'archive', ratio: 0.7 },
  ], null)).toBe('archive');
});
```

- [ ] **Step 2: Run the focused test and confirm it fails**

Run: `pnpm test -- src/app/section-navigation.test.ts`

Expected: FAIL because the helper does not exist.

- [ ] **Step 3: Implement the pure helper**

```ts
export type SectionId = 'map' | 'archive' | 'about';
export interface SectionVisibility { id: SectionId; ratio: number }

export function chooseObservedSection(
  entries: SectionVisibility[],
  lockedTarget: SectionId | null,
): SectionId | null {
  if (lockedTarget) return lockedTarget;
  return [...entries].sort((a, b) => b.ratio - a.ratio)[0]?.id ?? null;
}
```

- [ ] **Step 4: Wire navigation state and observer in `App.tsx`**

Add these bindings and effect inside `Experience`:

```tsx
const [activeSection, setActiveSection] = useState<SectionId>('map');
const navigationTargetRef = useRef<SectionId | null>(null);
const visibilityRef = useRef(new Map<SectionId, number>());

useEffect(() => {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const id = entry.target.id as SectionId;
      visibilityRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
    }

    const lockedTarget = navigationTargetRef.current;
    if (lockedTarget) {
      const top = document.getElementById(lockedTarget)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      if (Math.abs(top - 64) <= 12) navigationTargetRef.current = null;
      else {
        setActiveSection(lockedTarget);
        return;
      }
    }

    const next = chooseObservedSection(
      [...visibilityRef.current].map(([id, ratio]) => ({ id, ratio })),
      null,
    );
    if (next) setActiveSection(next);
  }, { rootMargin: '-64px 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75] });

  for (const id of SECTION_IDS) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  }
  return () => observer.disconnect();
}, []);
```

Replace `go` and the three button attributes with:

```tsx
const go = (id: SectionId) => {
  navigationTargetRef.current = id;
  setActiveSection(id);
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setMenuOpen(false);
};

<button aria-current={activeSection === 'map' ? 'page' : undefined} onClick={() => go('map')}>地图</button>
<button aria-current={activeSection === 'archive' ? 'page' : undefined} onClick={() => go('archive')}>实践档案</button>
<button aria-current={activeSection === 'about' ? 'page' : undefined} onClick={() => go('about')}>关于项目</button>
```

- [ ] **Step 5: Run focused and full tests**

Run: `pnpm test -- src/app/section-navigation.test.ts && pnpm test`

Expected: all tests pass.

### Task 4: Browser calibration and final verification

**Files:**
- Modify: `design-qa.md`
- Create or replace: `qa-fixed-map-1586x992.png`
- Create: `qa-fixed-map-768x1024.png`
- Create: `qa-fixed-map-375x812.png`

**Interfaces:**
- Consumes: the local preview at `http://127.0.0.1:4173/`.
- Produces: visual and interaction evidence for the four fixes.

- [ ] **Step 1: Run the production checks**

Run: `pnpm test && pnpm build && git diff --check`

Expected: all tests and the Vite production build pass with no whitespace errors.

- [ ] **Step 2: Verify fixed map behavior at 1586×992**

Confirm all 11 points sit on their intended cities, no zoom controls exist, wheel input does not change the SVG, and route lines join the same fixed points.

- [ ] **Step 3: Verify navigation**

Click 地图, 实践档案, 关于项目 in turn and confirm only the clicked button has `aria-current="page"`. Scroll manually between sections and confirm the indicator follows the visible section after the click lock releases.

- [ ] **Step 4: Verify continuous playback**

Select 抗战文艺, start playback at 1938, and wait through 1942. Confirm it advances to 1949 with 新中国时期 active and remains playing. Confirm it pauses only after 1978.

- [ ] **Step 5: Capture responsive evidence**

Save browser captures at 1586×992, 768×1024, and 375×812. Confirm the SVG image and points share the same slice transform and no page-level horizontal overflow occurs.

- [ ] **Step 6: Update QA, stage, and commit**

Record the root causes, interactions, screenshot paths, test count, and build result in `design-qa.md`, then commit the verified implementation.
