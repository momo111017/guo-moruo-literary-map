# Design QA — 文学地图重设计 v2

- Source visual truth: `/Users/学习/暑期实践/literary-map/docs/superpowers/specs/assets/literary-map-redesign-v2-reference.png`
- Implementation URL: `http://127.0.0.1:4173/`
- Primary implementation screenshot: `/Users/学习/暑期实践/literary-map/qa-redesign-1586x992.png`
- Responsive screenshots: `qa-redesign-1440x900.png`, `qa-redesign-768x1024.png`, `qa-redesign-375x812.png`
- Combined comparison: `qa-redesign-comparison.png`
- Viewport and density: source and primary implementation are both 1586×992 px at device scale 1.
- Compared state: 1892, 少年启蒙 active, 乐山·沙湾 selected. The mobile initial state deliberately closes the place drawer to protect the map.

## Full-view comparison evidence

The combined image places the approved Image Gen reference on the left and the live browser capture on the right at the same viewport. The implementation reproduces the centered three-item header, full-bleed warm paper map, upper-left title card, upper-right place dossier, ink-and-vermilion palette, and two-level bottom journey controller. Product behavior intentionally supersedes the static mock where they conflict: only the current period route is solid, previous routes are dashed, and future routes are absent.

## Focused comparison evidence

- Title card: large Song-style title, vermilion subtitle, short lead and filled primary action retain the reference hierarchy and footprint.
- Map: the generated ink-wash East Asia background fills the entire map field; labels are protected from coastlines and the default view is enlarged around the active Chinese locations.
- Place dossier: the right card follows the reference's paper treatment and editorial hierarchy while using verified project copy and a real field-research photograph.
- Journey controller: play control, six stages and the year rail remain visible together at desktop widths; narrow screens use horizontal scrolling without creating page-level overflow.

## Required fidelity surfaces

- Typography: all visible Chinese interface text uses the Songti/STSong/Noto Serif family, including the play control. The former bold sans-serif treatment is removed.
- Spacing and layout: the map occupies the full first viewport beneath the 64 px header. The title and dossier float over the map without leaving an unfilled band. `关于项目` occupies a full viewport and scrolls to exactly below the sticky header.
- Colors and surfaces: warm rice paper, ink black, muted grey-green and vermilion match the reference. Interactive controls use moderate radii, filled states and restrained shadows instead of thin, hard-edged outlines.
- Imagery: `east-asia-ink-map-background-v1.png` is a dedicated, text-free Image Gen asset sized to the approved composition; the dossier uses `field-courtyard-tour.jpg` from the field archive.
- Copy: location name, dates, story and research caption come from the project's source-linked content rather than the generated reference's placeholder prose.
- Icons: playback uses Phosphor Play/Pause icons. Map zoom remains clearly labeled with Chinese text.

## Comparison history

1. P2 — The first v2 capture left 成都 and 乐山 too close and made the map feel smaller than the reference. Fix: compact map labels, give the active locations separate placements, and increase the default map scale from 1.14 to 1.22.
2. P2 — The first dossier title used the long source name and weakened the visual hierarchy. Fix: use the concise display title `乐山·沙湾` while retaining the complete place name in metadata and accessibility labels.
3. P2 — Section navigation initially relied on the browser's default scroll block. Fix: set `block: 'start'`; browser measurement now reports `关于项目` at 64.2 px below the top with a 64 px sticky header, and returning to 地图 reports `scrollY: 0` and map top 64 px.
4. P2 — The mobile map initially risked being obscured by the place dossier. Fix: start widths up to 767 px with the drawer closed and open it only after a location selection; the close control restores the unobstructed map.

## Browser verification

- Route semantics: initial state renders one current route and no future routes. Selecting 求学赴日 renders one past dashed route and three current solid segments, with future segments absent.
- Navigation: 地图 returns to `scrollY: 0`; 关于项目 lands directly below the sticky header and fills the remaining viewport.
- Mobile interaction: 导航 opens and closes; selecting 乐山沙湾郭沫若故居 opens a 375 px-wide bottom dossier titled `乐山·沙湾`; 关闭地点详情 hides it again.
- Responsive viewports: 375×812, 768×1024, 1440×900 and 1586×992.
- Horizontal overflow: none at the checked phone and desktop viewports.
- Runtime console: no errors or warnings surfaced during the interaction pass.
- Automated verification: 9 test files / 27 tests passed; TypeScript and Vite production build passed.

## Implementation checklist

- [x] Removed the upper-left logo and the duplicate top-level 人生阶段 option.
- [x] Implemented past/current/future route visibility rules.
- [x] Enlarged and visually filled the map using the approved generated asset.
- [x] Kept map labels readable and separated from decorative coastline treatment.
- [x] Made 关于项目 a full-viewport destination.
- [x] Unified Chinese UI typography and strengthened primary actions.
- [x] Verified desktop, tablet and mobile layouts and core interactions.

final result: passed
