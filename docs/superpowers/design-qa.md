# Geospatial Watercolor Map Design QA

Date: 2026-08-20

## Primary result

- Screenshot: \`docs/superpowers/qa/qa-geospatial-map-1586x992.png\`
- Reference comparison: \`docs/superpowers/qa/qa-geospatial-comparison.png\`
- Geographic source: World Atlas 50m countries topology
- Rendering rule: the raster asset contains paper texture only; land, borders, routes, and literary locations share one D3 Mercator projection.

## Visual checks

| Viewport | Result | Notes |
| --- | --- | --- |
| 1586×992 | Pass | All 11 projected points are in the viewport; no horizontal overflow; Shanghai and Fukuoka sit on the authoritative land geometry; fixed map has no zoom controls. |
| 768×1024 | Pass | All 11 points remain in the SVG; the map uses \`xMidYMid meet\`; overlays retain the approved layout; navigation indicator starts on “地图”. |
| 375×812 | Pass | No page overflow; all 11 point hit areas remain in the viewport after closing the drawer; the active-stage location strip is visible; its minimum measured button height is 44px. |

## Interaction checks

- Header navigation: “实践档案” and “关于项目” both receive \`aria-current=\"page\"\` after navigation; About lands 64px below the fixed header and fills its own section.
- Keyboard points: Enter selected 冈山旧六高; Space selected 福冈九州帝大.
- Mobile fallback: choosing “成都四川高等学堂” opened the drawer with the matching heading.
- Playback: starting from 1913 advanced to 1914 after 1.9 seconds and remained in the playing state (“暂停行旅”), proving playback continues across the 少年启蒙 → 求学赴日 boundary.
- Routes at 1914: one past route is dashed, three current-stage routes are solid, and future routes are not rendered.
- Zoom/pan: no zoom controls are present; the map remains a fixed responsive SVG plane.

## Corrections made during QA

- Replaced the generated geography image with a geography-free rice-paper texture.
- Replaced manual pixel calibration with projection from each location’s source coordinates.
- Upgraded land data from the old 110m asset to the 50m topology and drew borders from the same source.
- Changed SVG fitting from \`slice\` to \`meet\` so the full geographic frame stays visible.
- Added a mobile active-stage place strip with 44px touch targets.

## Automated verification

- \`pnpm exec vitest run src/components/LiteraryMap.test.tsx src/geo/projection.test.ts\`: passed.
- \`pnpm build\`: passed.
- Full-suite verification is recorded in the final implementation commit.

---

# Admin 1 Detail and Timeline Motion QA

Date: 2026-08-20

## Primary result

- Desktop screenshot: `docs/superpowers/qa/qa-admin-motion-1586x992.png`
- Tablet screenshot: `docs/superpowers/qa/qa-admin-motion-768x1024.png`
- Mobile screenshot: `docs/superpowers/qa/qa-admin-motion-375x812.png`
- Before/after comparison: `docs/superpowers/qa/qa-admin-motion-comparison.png`
- Geographic sources: World Atlas 10m country geometry plus Natural Earth 10m Admin 1 boundaries, clipped to the fixed East Asia frame.

## Visual checks

| Viewport | Result | Notes |
| --- | --- | --- |
| 1586×992 | Pass | 135,552-character Admin 1 path renders between land and country borders; all 11 literary points remain projected; no horizontal overflow. |
| 768×1024 | Pass | Province and prefecture outlines remain legible beneath the fixed overlays; event and period rails scroll internally without widening the page. |
| 375×812 | Pass | The simplified mobile composition retains the detailed geography, 11 points, active-stage place strip, and internally scrolling timeline without page overflow. |

## Motion and interaction checks

- Timeline progress and traveler use the same computed event index; selecting 1921 produced `31.25%` for both.
- The shared rail and traveler use 700ms eased transitions; the keyed arrival pulse is attached only to the latest selected event.
- The traveler aligns with the first and last node centers. During QA the rail was moved from 40px to 35.5px and the redundant active dot hidden to remove a visible double marker.
- Playback advanced from 1913 to 1914 and then 1918 while `aria-pressed="true"`, confirming that period changes do not pause the journey.
- Reduced-motion CSS disables the rail transitions and removes the arrival pulse.
- Browser console contained no warnings or errors during the three viewport checks.

## Automated verification

- `pnpm test`: 11 files and 38 tests passed.
- `pnpm build`: passed, including deterministic Admin 1 asset validation before TypeScript and Vite compilation.
- `git diff --check`: passed.
