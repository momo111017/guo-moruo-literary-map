# Admin Boundaries and Timeline Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add authoritative 10m East Asia country/admin-1 boundaries and turn the event timeline into a continuous, reduced-motion-safe narrative animation.

**Architecture:** Preprocess Natural Earth Admin 1 once into a small committed TopoJSON asset, validate it before every production build, and expose its same-country internal mesh through the existing projection module. Keep timeline state in React, derive a single normalized progress value, and let CSS animate the progress rail, traveler, arrival pulse, year copy, and period card without adding another playback state machine.

**Tech Stack:** React 19, TypeScript 7, D3 Geo, TopoJSON Client, World Atlas 2.0.2, Natural Earth 5.1.1, Mapshaper 0.7.50, Vitest, Testing Library, CSS.

## Global Constraints

- Keep the fixed `1586 × 992` Mercator view, bounds `95°E—145°E, 8°N—50°N`, and `xMidYMid meet`.
- Do not change any literary location coordinate, route endpoint, 1.6-second playback interval, or existing page section.
- Use `world-atlas@2.0.2/countries-10m.json` for land and country borders.
- Use Natural Earth Admin 1 version 5.1.1; raw ZIP SHA-256 must equal `efc59726337323058f9446210adc96673179cd344e053666ee3d28cb58ba2b05`.
- Generate `src/assets/east-asia-admin1-10m.json` with `mapshaper@0.7.50`, `15% keep-shapes`; expected size is `192118` bytes and SHA-256 is `11e3876bdcdc6e82b5260113a98f710788535b056fb9914da9cbd6394fa43646`.
- Render only same-country Admin 1 internal meshes; never duplicate country borders in the province layer.
- Timeline motion uses `700ms cubic-bezier(0.22, 1, 0.36, 1)`; playback remains 1.6 seconds per event.
- Under `prefers-reduced-motion: reduce`, new animations and transitions are `none`.
- No runtime map network requests, map zoom, pan, new labels, or permanent pulse loops.

---

### Task 1: Commit and validate the reproducible Admin 1 asset

**Files:**
- Create: `src/assets/east-asia-admin1-10m.json`
- Create: `scripts/validate-map-assets.mjs`
- Create: `docs/data-sources.md`
- Modify: `package.json`

**Interfaces:**
- Consumes: Natural Earth ZIP at an optional `--source <path>`.
- Produces: validated Topology object `admin1` whose features retain only `properties.adm0_a3`.

- [ ] **Step 1: Reproduce the source and generated asset**

Run:

```bash
curl -L https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_1_states_provinces.zip -o /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip
shasum -a 256 /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip
unzip -q /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip -d /private/tmp/ne-admin1-5.1.1
pnpm dlx mapshaper@0.7.50 /private/tmp/ne-admin1-5.1.1/ne_10m_admin_1_states_provinces.shp -clip bbox=95,8,145,50 -filter-fields adm0_a3 -simplify 15% keep-shapes -rename-layers admin1 -o format=topojson /private/tmp/east-asia-admin1-10m.json
cp /private/tmp/east-asia-admin1-10m.json src/assets/east-asia-admin1-10m.json
```

Expected: raw SHA is `efc597…b05`; Mapshaper reports 11 repaired intersections; output is 192118 bytes.

- [ ] **Step 2: Add the validator before wiring the build**

Create `scripts/validate-map-assets.mjs`:

```js
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const OUTPUT_PATH = resolve('src/assets/east-asia-admin1-10m.json');
const OUTPUT_BYTES = 192118;
const OUTPUT_SHA = '11e3876bdcdc6e82b5260113a98f710788535b056fb9914da9cbd6394fa43646';
const SOURCE_SHA = 'efc59726337323058f9446210adc96673179cd344e053666ee3d28cb58ba2b05';

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');
const output = await readFile(OUTPUT_PATH);
const outputStat = await stat(OUTPUT_PATH);
const topology = JSON.parse(output.toString('utf8'));

if (outputStat.size !== OUTPUT_BYTES) throw new Error(`Admin 1 asset size mismatch: ${outputStat.size}`);
if (sha256(output) !== OUTPUT_SHA) throw new Error('Admin 1 asset SHA-256 mismatch');
if (topology.type !== 'Topology') throw new Error('Admin 1 asset is not TopoJSON');
if (!topology.objects?.admin1) throw new Error('Admin 1 topology object is missing');
if (!Array.isArray(topology.arcs) || topology.arcs.length === 0) throw new Error('Admin 1 topology has no arcs');

const sourceFlag = process.argv.indexOf('--source');
if (sourceFlag >= 0) {
  const sourcePath = process.argv[sourceFlag + 1];
  if (!sourcePath) throw new Error('--source requires a ZIP path');
  const source = await readFile(resolve(sourcePath));
  if (sha256(source) !== SOURCE_SHA) throw new Error('Natural Earth source SHA-256 mismatch');
}

console.log(`Validated Admin 1 asset: ${outputStat.size} bytes`);
```

- [ ] **Step 3: Run the validator with the raw source**

Run:

```bash
node scripts/validate-map-assets.mjs --source /private/tmp/ne_10m_admin_1_states_provinces-5.1.1.zip
```

Expected: `Validated Admin 1 asset: 192118 bytes`.

- [ ] **Step 4: Wire validation into the production build**

Change `package.json` scripts to:

```json
{
  "build": "node scripts/validate-map-assets.mjs && tsc -b && vite build",
  "validate:map-assets": "node scripts/validate-map-assets.mjs"
}
```

Keep every other script unchanged.

- [ ] **Step 5: Record data provenance**

Create `docs/data-sources.md` with the Natural Earth page, fixed CDN URL, version 5.1.1, both SHA-256 values, Mapshaper 0.7.50, the exact commands from Step 1, and note that `adm0_a3` is retained only to exclude cross-country lines.

- [ ] **Step 6: Verify and commit**

Run:

```bash
pnpm validate:map-assets
pnpm build
```

Expected: validator prints 192118 bytes; build succeeds.

```bash
git add src/assets/east-asia-admin1-10m.json scripts/validate-map-assets.mjs docs/data-sources.md package.json
git commit -m "data: add reproducible East Asia admin boundaries"
```

### Task 2: Upgrade the shared projection to 10m country and Admin 1 geometry

**Files:**
- Modify: `src/geo/projection.ts`
- Modify: `src/geo/projection.test.ts`

**Interfaces:**
- Consumes: `world-atlas/countries-10m.json`, `src/assets/east-asia-admin1-10m.json`.
- Produces: `LiteraryProjection.administrativeBorders: GeoJSON.MultiLineString` alongside unchanged `land`, `borders`, and `projectCoordinate()`.

- [ ] **Step 1: Write failing geometry assertions**

Add to `src/geo/projection.test.ts`:

```ts
it('exposes 10m country and same-country Admin 1 boundary paths', () => {
  const map = createLiteraryProjection(1586, 992);

  expect(map.path(map.land)).toMatch(/^M/);
  expect(map.path(map.borders)).toMatch(/^M/);
  expect(map.path(map.administrativeBorders)).toMatch(/^M/);
  expect(map.administrativeBorders.coordinates.length).toBeGreaterThan(50);
});
```

Keep all existing location relationship and `geoContains` tests.

- [ ] **Step 2: Run the projection test to prove it fails**

Run:

```bash
pnpm exec vitest run src/geo/projection.test.ts
```

Expected: FAIL because `administrativeBorders` does not exist.

- [ ] **Step 3: Implement the 10m geometry source**

In `src/geo/projection.ts`:

```ts
import worldTopology from 'world-atlas/countries-10m.json';
import adminTopologySource from '../assets/east-asia-admin1-10m.json';

type AdminTopologyLike = {
  type: 'Topology';
  objects: {
    admin1: unknown;
  };
};

const adminTopology = adminTopologySource as unknown as AdminTopologyLike;
const administrativeBorders = mesh(
  adminTopology as never,
  adminTopology.objects.admin1 as never,
  (left, right) => (
    left !== right
    && left.properties?.adm0_a3 === right.properties?.adm0_a3
  ),
) as unknown as GeoJSON.MultiLineString;
```

Add this field to the interface and return value:

```ts
administrativeBorders: GeoJSON.MultiLineString;
```

Do not change `MAP_BOUNDS`, `boundsFeature`, projection fitting, clipping, or `projectCoordinate()`.

- [ ] **Step 4: Run tests and commit**

Run:

```bash
pnpm exec vitest run src/geo/projection.test.ts
```

Expected: all projection tests pass.

```bash
git add src/geo/projection.ts src/geo/projection.test.ts
git commit -m "feat: expose detailed East Asia administrative geometry"
```

### Task 3: Render and style the new map hierarchy

**Files:**
- Modify: `src/components/LiteraryMap.tsx`
- Modify: `src/components/LiteraryMap.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `literaryProjection.administrativeBorders`.
- Produces: SVG path `data-testid="map-admin-borders"` between land and country borders.

- [ ] **Step 1: Write the failing layer test**

Add to the main map test:

```ts
expect(screen.getByTestId('map-admin-borders').getAttribute('d')).toMatch(/^M/);
const layerOrder = [
  'map-land',
  'map-admin-borders',
  'map-borders',
].map((id) => screen.getByTestId(id));
expect(layerOrder[0].compareDocumentPosition(layerOrder[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
expect(layerOrder[1].compareDocumentPosition(layerOrder[2]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
```

- [ ] **Step 2: Run the component test to prove it fails**

Run:

```bash
pnpm exec vitest run src/components/LiteraryMap.test.tsx
```

Expected: FAIL because `map-admin-borders` is missing.

- [ ] **Step 3: Add the path layer**

At module scope in `LiteraryMap.tsx`:

```ts
const administrativeBorderPath =
  literaryProjection.path(literaryProjection.administrativeBorders) ?? undefined;
```

Render after `map-land` and before `map-borders`:

```tsx
<path
  data-testid="map-admin-borders"
  className="map-admin-borders"
  d={administrativeBorderPath}
  aria-hidden="true"
/>
```

- [ ] **Step 4: Style coast, Admin 1, and country hierarchy**

Replace the relevant map rules in `src/styles.css` with:

```css
.map-land {
  fill: rgba(196, 186, 160, 0.5);
  stroke: rgba(44, 41, 34, 0.72);
  stroke-width: 1.8;
  vector-effect: non-scaling-stroke;
}
.map-admin-borders {
  fill: none;
  stroke: rgba(82, 75, 62, 0.3);
  stroke-width: 0.55;
  vector-effect: non-scaling-stroke;
}
.map-borders {
  fill: none;
  stroke: rgba(62, 56, 47, 0.48);
  stroke-width: 1.1;
  vector-effect: non-scaling-stroke;
}
```

Inside `@media (max-width: 767px)` add:

```css
.map-admin-borders { stroke-opacity: 0.68; }
```

- [ ] **Step 5: Verify and commit**

Run:

```bash
pnpm exec vitest run src/components/LiteraryMap.test.tsx src/geo/projection.test.ts
pnpm build
```

Expected: tests and build pass.

```bash
git add src/components/LiteraryMap.tsx src/components/LiteraryMap.test.tsx src/styles.css
git commit -m "feat: draw East Asia province and prefecture boundaries"
```

### Task 4: Add one-source-of-truth timeline motion

**Files:**
- Modify: `src/components/Timeline.tsx`
- Modify: `src/components/Timeline.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: existing `events`, `currentEventId`, `activePeriodId`, `isPlaying`.
- Produces: `timeline-progress`, `timeline-traveler`, optional keyed `timeline-arrival-pulse`, and keyed `timeline__now-content`; no new callback props.

- [ ] **Step 1: Write failing progress, pulse, and single-event tests**

Add this test after the existing keyboard test:

```ts
it('derives one animated progress state and cancels stale arrivals', () => {
  const props = {
    events: content.timelineEvents,
    periods: content.periods,
    activePeriodId: 'youth',
    isPlaying: false,
    onSelect: vi.fn(),
    onSelectPeriod: vi.fn(),
    onTogglePlay: vi.fn(),
  };
  const view = render(<Timeline {...props} currentEventId="event-1892" />);

expect(screen.getByTestId('timeline-progress')).toHaveStyle({ width: '0%' });
expect(screen.getByTestId('timeline-traveler')).toHaveStyle({ left: '0%' });
expect(screen.queryByTestId('timeline-arrival-pulse')).not.toBeInTheDocument();

  view.rerender(<Timeline {...props} currentEventId="event-1921" />);

expect(screen.getByTestId('timeline-progress')).toHaveStyle({ width: '31.25%' });
expect(screen.getByTestId('timeline-traveler')).toHaveStyle({ left: '31.25%' });
expect(screen.getByTestId('timeline-arrival-pulse')).toHaveAttribute('data-event-id', 'event-1921');
expect(screen.getByTestId('timeline-now-content')).toHaveAttribute('data-event-id', 'event-1921');

  view.rerender(<Timeline {...props} currentEventId="event-1910" />);
  view.rerender(<Timeline {...props} currentEventId="event-1913" />);
  view.rerender(<Timeline {...props} currentEventId="event-1914" />);
  expect(screen.getAllByTestId('timeline-arrival-pulse')).toHaveLength(1);
  expect(screen.getByTestId('timeline-arrival-pulse')).toHaveAttribute('data-event-id', 'event-1914');

  view.rerender(
    <Timeline
      {...props}
      events={[content.timelineEvents[0]]}
      currentEventId="event-1892"
    />,
  );
  expect(screen.getByTestId('timeline-progress')).toHaveStyle({ width: '0%' });
  expect(screen.getByTestId('timeline-traveler')).toHaveStyle({ left: '0%' });
});
```

- [ ] **Step 2: Run the timeline test to prove it fails**

Run:

```bash
pnpm exec vitest run src/components/Timeline.test.tsx
```

Expected: FAIL because the motion test IDs do not exist.

- [ ] **Step 3: Derive progress and suppress initial pulse**

At the top of `Timeline`:

```ts
const currentIndex = Math.max(0, events.findIndex((event) => event.id === currentEventId));
const eventCount = Math.max(1, events.length);
const progress = eventCount > 1 ? currentIndex / (eventCount - 1) : 0;
const progressPercent = `${progress * 100}%`;
const initialEventId = useRef(currentEventId);
const hasMoved = useRef(false);
if (currentEventId !== initialEventId.current) hasMoved.current = true;
```

Keep the existing `currentButton` ref and keyboard selection.

- [ ] **Step 4: Key the year/title content**

Replace the contents of `.timeline__now` with:

```tsx
<div
  key={currentEventId}
  className="timeline__now-content"
  data-testid="timeline-now-content"
  data-event-id={currentEventId}
>
  <strong>{events[currentIndex].year}</strong>
  <span>{events[currentIndex].title}</span>
</div>
```

- [ ] **Step 5: Replace segmented lines with a shared rail**

Wrap the event list:

```tsx
<div className="timeline__events-scroll">
  <div
    className="timeline__rail"
    style={{ '--event-count': eventCount } as CSSProperties}
  >
    <div className="timeline__track" aria-hidden="true">
      <span
        data-testid="timeline-progress"
        className="timeline__progress"
        style={{ width: progressPercent }}
      />
      <span
        data-testid="timeline-traveler"
        className="timeline__traveler"
        style={{ left: progressPercent }}
      >
        {hasMoved.current && (
          <i
            key={currentEventId}
            data-testid="timeline-arrival-pulse"
            data-event-id={currentEventId}
            className="timeline__arrival-pulse"
          />
        )}
      </span>
    </div>
    <ol className="timeline__events">
      {events.map((event, index) => {
        const active = event.id === currentEventId;
        return (
          <li key={event.id}>
            <button
              ref={active ? currentButton : undefined}
              type="button"
              className={`timeline__event${active ? ' is-active' : ''}${index < currentIndex ? ' is-past' : ''}`}
              aria-current={active ? 'step' : undefined}
              onClick={() => onSelect(event.id)}
            >
              <span className="timeline__dot" aria-hidden="true" />
              <span className="timeline__year">{event.year}</span>
            </button>
          </li>
        );
      })}
    </ol>
  </div>
</div>
```

Import `type CSSProperties` from React and cast the custom property as:

```ts
style={{ '--event-count': eventCount } as CSSProperties}
```

The existing event mapping remains byte-for-byte except for removing reliance on `.timeline__event::before`.

- [ ] **Step 6: Add the motion CSS**

Use:

```css
.timeline__now-content { animation: timeline-now-enter 360ms cubic-bezier(0.22, 1, 0.36, 1); }
.timeline__periods button { transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1), background-color 450ms ease, border-color 450ms ease, color 450ms ease; }
.timeline__periods button.is-active { transform: translateY(-2px); }
.timeline__events-scroll { grid-column: 2; grid-row: 2; min-width: 0; overflow-x: auto; }
.timeline__rail { position: relative; min-width: max(100%, calc(var(--event-count) * 58px)); }
.timeline__events {
  display: grid;
  grid-template-columns: repeat(var(--event-count), minmax(48px, 1fr));
  margin: 0;
  padding: 13px 0 5px;
  overflow: visible;
}
.timeline__track {
  position: absolute;
  z-index: 0;
  top: 40px;
  right: calc(50% / var(--event-count));
  left: calc(50% / var(--event-count));
  height: 1px;
  background: rgba(66, 64, 58, 0.38);
}
.timeline__progress {
  position: absolute;
  inset: 0 auto auto 0;
  height: 2px;
  background: var(--vermilion);
  transform-origin: left center;
  transition: width 700ms cubic-bezier(0.22, 1, 0.36, 1);
}
.timeline__traveler {
  position: absolute;
  top: 50%;
  width: 18px;
  height: 18px;
  border: 4px solid var(--paper);
  border-radius: 50%;
  outline: 2px solid var(--vermilion);
  background: var(--vermilion);
  transform: translate(-50%, -50%);
  transition: left 700ms cubic-bezier(0.22, 1, 0.36, 1);
}
.timeline__arrival-pulse {
  position: absolute;
  inset: -7px;
  border: 1px solid var(--vermilion);
  border-radius: 50%;
  opacity: 0;
  animation: timeline-arrival 650ms ease-out 700ms both;
}
.timeline__event { position: relative; z-index: 1; }
.timeline__event::before { content: none; }
.timeline__event.is-active .timeline__dot { width: 9px; height: 9px; border: 1px solid var(--moss); outline: 0; background: transparent; }

@keyframes timeline-now-enter {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes timeline-arrival {
  0% { opacity: 0.45; transform: scale(0.72); }
  100% { opacity: 0; transform: scale(1.45); }
}
```

Inside reduced motion:

```css
.timeline__progress,
.timeline__traveler,
.timeline__periods button { transition: none !important; }
.timeline__now-content,
.timeline__arrival-pulse { animation: none !important; }
.timeline__arrival-pulse { display: none; }
```

Update mobile rules so `.timeline__events-scroll`, not `.timeline__events`, owns overflow and padding.

- [ ] **Step 7: Run tests and commit**

Run:

```bash
pnpm exec vitest run src/components/Timeline.test.tsx
pnpm test
pnpm build
```

Expected: all tests and build pass.

```bash
git add src/components/Timeline.tsx src/components/Timeline.test.tsx src/styles.css
git commit -m "feat: animate literary timeline progression"
```

### Task 5: Browser QA and final evidence

**Files:**
- Modify: `docs/superpowers/design-qa.md`
- Create: `docs/superpowers/qa/qa-admin-motion-1586x992.png`
- Create: `docs/superpowers/qa/qa-admin-motion-768x1024.png`
- Create: `docs/superpowers/qa/qa-admin-motion-375x812.png`
- Create: `docs/superpowers/qa/qa-admin-motion-comparison.png`

**Interfaces:**
- Consumes: local app at `http://127.0.0.1:4173/`.
- Produces: final viewport evidence and regression record.

- [ ] **Step 1: Run automated verification**

Run:

```bash
pnpm validate:map-assets
pnpm test
pnpm build
git diff --check
```

Expected: asset validates, all tests pass, build succeeds, and no whitespace errors appear.

- [ ] **Step 2: Inspect the three viewports in the in-app browser**

At 1586×992, 768×1024, and 375×812 verify:

- China province lines and Japan prefecture lines are visible.
- Country borders remain darker than Admin 1 lines.
- All 11 literary locations remain aligned and selectable.
- No zoom controls or page-level horizontal overflow.
- Timeline first and last traveler positions align with node centers.
- 1913 → 1914 auto playback keeps playing and animates the active period without layout shift.
- Rapid `1910 → 1913 → 1914` selection leaves only the 1914 pulse.
- With reduced-motion emulation, progress and traveler have no transition and the pulse is hidden.
- Browser console contains no errors.

Save screenshots to:

- `docs/superpowers/qa/qa-admin-motion-1586x992.png`
- `docs/superpowers/qa/qa-admin-motion-768x1024.png`
- `docs/superpowers/qa/qa-admin-motion-375x812.png`

- [ ] **Step 3: Compare against the approved reference**

Place `docs/superpowers/specs/assets/literary-map-redesign-v2-reference.png` beside `qa-admin-motion-1586x992.png` and save `qa-admin-motion-comparison.png`. Inspect the combined image for line density, hierarchy, clipped overlays, and typography.

- [ ] **Step 4: Update QA notes and commit**

Append exact viewport findings, computed transition durations, reduced-motion results, source checksum, test count, and final screenshot path to `docs/superpowers/design-qa.md`.

```bash
git add docs/superpowers/design-qa.md docs/superpowers/qa
git commit -m "test: verify detailed map and timeline motion"
git status -sb
```

Expected: clean worktree.
