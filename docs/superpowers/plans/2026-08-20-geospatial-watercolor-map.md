# Geospatial Watercolor Map Implementation Plan

> **For Codex:** Execute this plan task-by-task in the current thread. Preserve the approved fixed-map interaction model and verify every visual change in the in-app browser.

**Goal:** Replace the manually calibrated AI-map point plane with a real 50m geographic projection while retaining the warm ink-paper art direction and all existing navigation, route, detail, and playback behavior.

**Architecture:** Use \`world-atlas@2.0.2\` TopoJSON as the geographic source, convert its countries topology to GeoJSON land and border geometry through \`topojson-client\`, and project both geography and every literary location through one D3 Mercator instance. The raster layer becomes a geography-free paper texture; the SVG owns all coastlines, borders, routes, and points, so every geographic element shares one coordinate system.

**Tech Stack:** React 19, TypeScript, Vite, D3 Geo, TopoJSON Client, World Atlas 50m, Vitest, Testing Library, CSS, ImageGen.

---

## Task 1: Make geography and locations share one tested projection

**Files:**

- Modify: \`package.json\`
- Modify: \`pnpm-lock.yaml\`
- Modify: \`src/geo/projection.ts\`
- Modify: \`src/geo/projection.test.ts\`
- Reference: \`src/content.ts\`

### Step 1: Add the 50m topology source

Run:

\`\`\`bash
pnpm add world-atlas@2.0.2 --store-dir /Users/liyuhan/Library/pnpm/store/v11
\`\`\`

Expected: dependency files record \`world-atlas@2.0.2\` without unrelated changes.

### Step 2: Write projection tests first

Add tests that:

- Project all 11 \`locations\` inside the fixed \`1586×992\` plane.
- Assert Chengdu is north of Leshan, Shanghai is east of Wuhan, Fukuoka is east of Shanghai, and Ichikawa is east of Okayama.
- Assert \`map.path(map.land)\` and \`map.path(map.borders)\` return SVG paths.
- Assert \`geoContains(map.land, shanghai.coordinates)\` and \`geoContains(map.land, fukuoka.coordinates)\` are true.

Run:

\`\`\`bash
pnpm test -- src/geo/projection.test.ts
\`\`\`

Expected: the new land/border assertions fail against the current 110m implementation.

### Step 3: Implement the shared 50m source

In \`src/geo/projection.ts\`, import \`world-atlas/countries-50m.json\`; convert \`objects.land\` with \`feature\`, build country borders with:

\`\`\`ts
const borders = mesh(
  topology,
  worldTopology.objects.countries as never,
  (left, right) => left !== right,
)
\`\`\`

Keep the approved bounds \`[[95, 8], [145, 50]]\`, expose \`land\` and \`borders\`, and keep \`projectCoordinate\` as the only coordinate-to-pixel function. Use the smallest local topology type necessary if JSON inference is too broad.

Run:

\`\`\`bash
pnpm test -- src/geo/projection.test.ts
\`\`\`

Expected: all projection tests pass.

### Step 4: Commit the projection foundation

\`\`\`bash
git add package.json pnpm-lock.yaml src/geo/projection.ts src/geo/projection.test.ts
git commit -m "feat: project literary map from 50m geography"
\`\`\`

## Task 2: Replace the false map image with paper texture and vector geography

**Files:**

- Create: \`public/media/east-asia-ink-texture-v2.png\`
- Modify: \`src/components/LiteraryMap.tsx\`
- Modify: \`src/components/LiteraryMap.test.tsx\`
- Modify: \`src/index.css\`
- Delete: \`src/geo/image-map-points.ts\`
- Delete: \`src/geo/image-map-points.test.ts\`

### Step 1: Generate a geography-free texture

Use ImageGen with:

\`\`\`text
1586×992 seamless-looking warm ivory rice-paper texture, archival Chinese ink-wash mood, subtle paper fibers and low-contrast irregular gray-beige ink granulation, nondirectional soft cloudy wash, equally quiet across the center, left, and right. Flat front-facing production background. Strictly no recognizable objects or landscape: no map, continents, coastlines, islands, borders, mountains, rivers, waves, roads, dots, labels, symbols, text, frames, UI, vignette, or gradient bands.
\`\`\`

Save it as \`public/media/east-asia-ink-texture-v2.png\`, mechanically crop/resize to exactly \`1586×992\` if needed, and inspect it for forbidden geography-like marks.

### Step 2: Write component expectations first

Update \`src/components/LiteraryMap.test.tsx\` to assert:

\`\`\`ts
expect(screen.getByTestId('literary-map')).toHaveAttribute('viewBox', '0 0 1586 992')
expect(screen.getByTestId('literary-map')).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet')
expect(screen.getByTestId('map-texture')).toHaveAttribute('href', '/media/east-asia-ink-texture-v2.png')
expect(screen.getByTestId('map-land')).toHaveAttribute('d', expect.stringMatching(/^M/))
expect(screen.getByTestId('map-borders')).toHaveAttribute('d', expect.stringMatching(/^M/))
expect(screen.queryByRole('button', { name: /放大地图|缩小地图|重置地图/ })).not.toBeInTheDocument()
\`\`\`

For every location, compare the point’s SVG transform with \`createLiteraryProjection(1586, 992).projectCoordinate(location.coordinates)\`.

Run:

\`\`\`bash
pnpm test -- src/components/LiteraryMap.test.tsx
\`\`\`

Expected: the tests fail against the old manually calibrated image plane.

### Step 3: Render every layer in one SVG coordinate system

In \`LiteraryMap.tsx\`:

- Remove \`getImageMapPoint\`.
- Create one \`createLiteraryProjection(1586, 992)\`.
- Project every point and route endpoint from \`location.coordinates\`.
- Set \`preserveAspectRatio="xMidYMid meet"\`.
- Render, in order: the texture image, blurred land shadow path, real land path, country-border path, routes, points, and labels.
- Add \`data-testid\` values \`map-texture\`, \`map-land\`, \`map-borders\`, and \`map-point-{id}\`.
- Preserve route semantics: past dashed, current solid, future hidden.
- Preserve point click/keyboard activation, details, drawer, and playback.

### Step 4: Style the authoritative geography

Add restrained ink styles in \`src/index.css\`:

\`\`\`css
.map-stage { background: #e9e2d2; }
.map-land-shadow {
  fill: rgba(117, 105, 82, 0.18);
  stroke: rgba(53, 48, 39, 0.22);
  stroke-width: 5;
  filter: blur(3px);
}
.map-land {
  fill: rgba(203, 194, 170, 0.62);
  stroke: rgba(44, 41, 34, 0.76);
  stroke-width: 2.2;
  vector-effect: non-scaling-stroke;
}
.map-borders {
  fill: none;
  stroke: rgba(78, 71, 58, 0.22);
  stroke-width: 0.8;
  stroke-dasharray: 2 3;
  vector-effect: non-scaling-stroke;
}
\`\`\`

Tune opacity/weights only during QA; never distort the geographic path.

### Step 5: Remove the obsolete calibration files

Delete \`src/geo/image-map-points.ts\` and its test, then run:

\`\`\`bash
rg "image-map-points|getImageMapPoint" src
\`\`\`

Expected: no matches.

### Step 6: Verify and commit the vector map

\`\`\`bash
pnpm test -- src/components/LiteraryMap.test.tsx src/geo/projection.test.ts
pnpm build
git add public/media/east-asia-ink-texture-v2.png src/components/LiteraryMap.tsx src/components/LiteraryMap.test.tsx src/index.css src/geo/image-map-points.ts src/geo/image-map-points.test.ts
git commit -m "feat: render literary travel on real ink geography"
\`\`\`

## Task 3: Preserve mobile access and complete interaction/visual QA

**Files:**

- Modify: \`src/index.css\`
- Modify: \`src/components/LiteraryMap.test.tsx\`
- Modify: \`docs/superpowers/design-qa.md\`
- Create: \`docs/superpowers/qa/qa-geospatial-map-1586x992.png\`
- Create: \`docs/superpowers/qa/qa-geospatial-map-768x1024.png\`
- Create: \`docs/superpowers/qa/qa-geospatial-map-375x812.png\`
- Create: \`docs/superpowers/qa/qa-geospatial-comparison.png\`

### Step 1: Add a mobile-only location fallback

Below 768px, reveal the existing \`.map-place-index\` as a horizontally scrolling strip. Its buttons must have \`min-height: 44px\`, content-width, soft pill borders, and a red \`aria-pressed="true"\` state. Add a component test that clicks an index button and confirms the selected detail heading changes.

### Step 2: Run regression checks

\`\`\`bash
pnpm test
pnpm build
\`\`\`

Expected: all tests and the production build pass.

### Step 3: Inspect in the in-app browser

At \`http://127.0.0.1:4173/\`, capture and inspect:

- \`1586×992\`: all 11 locations visible; Shanghai/Fukuoka align with real land; no zoom controls.
- \`768×1024\`: entire East Asia frame remains visible and the navigation indicator follows every section.
- \`375×812\`: no horizontal page overflow; location strip available; targets at least 44px; mobile drawer works.

Exercise point click/Enter/Space, route past/current/future states, playback across a stage boundary, header navigation, drawer open/close, and full-page About. Save the three viewport screenshots at the paths above.

### Step 4: Compare with the approved visual direction

Place \`docs/superpowers/specs/assets/literary-map-redesign-v2-reference.png\` beside the final 1586 screenshot and save \`docs/superpowers/qa/qa-geospatial-comparison.png\`. Coast detail may differ because real geography is authoritative; paper, ink, red accent, typography, and hierarchy should remain aligned with the reference.

### Step 5: Record QA and commit

Update \`docs/superpowers/design-qa.md\` with viewports, interaction results, visual corrections, and the primary screenshot path.

\`\`\`bash
git diff --check
git status -sb
git add src/index.css src/components/LiteraryMap.test.tsx docs/superpowers/design-qa.md docs/superpowers/qa
git commit -m "test: verify geospatial map across viewports"
\`\`\`

Expected: a clean worktree after the commit.

