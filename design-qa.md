# Design QA

- Source visual truth: `/Users/学习/暑期实践/docs/superpowers/specs/assets/guo-moruo-literary-map-ui-concept-v1.png`
- Implementation URL: `http://127.0.0.1:4173/`
- Primary implementation screenshot: `/Users/学习/暑期实践/literary-map/qa-desktop-1440x900-final.png`
- Responsive screenshots: `qa-mobile-375x812-final.png`, `qa-tablet-768x1024.png`, `qa-desktop-1920x1080.png`
- Combined comparison: `qa-comparison-desktop.png`
- Viewport and density: desktop 1440×900 CSS px at device scale 1; source 1568×1003 px normalized to 1406×900; implementation 1440×900 px; combined comparison 2846×900 px.
- State: initial event 1892, all routes available, 少年启蒙 active, 乐山沙湾故居 selected on desktop and tablet; mobile begins with the detail drawer closed.

## Full-view comparison evidence

The combined comparison places the approved Image Gen concept on the left and the final browser capture on the right. Both use a warm paper field, ink-and-vermilion palette, narrow top navigation, large Song-style title, East Asia map, right-hand place dossier, and a full-width bottom timeline. The implementation uses the approved three-region relationship while giving the phase selector a permanent left rail. Future routes remain low-contrast because the product specification requires progress by year rather than showing the complete route as already travelled.

## Focused comparison evidence

The 1440×900 capture keeps the map, title hierarchy, complete six-stage selector, first location card and timeline readable in one frame. The 375×812 capture verifies the separate mobile composition: condensed title, horizontally scrollable phase list, simplified map labels, 51 px location buttons and timeline controls. A separate close/open interaction check verified the bottom detail drawer. No additional crop was necessary because the panel typography, image crop and map labels are readable at the saved desktop and mobile sizes.

## Required fidelity surfaces

- Fonts and typography: Songti/STSong/Noto Serif fallbacks reproduce the editorial display treatment; sans-serif is limited to small controls and metadata. Heading scale, red subheads and compact navigation follow the target. Long factual copy wraps without truncation.
- Spacing and layout rhythm: desktop retains the source's left narrative, central map, right dossier and bottom timeline. Straight hairlines and nearly square controls replace generic rounded cards. All seven phase buttons fit above the timeline at 1440×900 and 1920×1080.
- Colors and visual tokens: `#F3EEE2`, `#211E1A`, `#A64032` and `#687067` map to warm paper, ink, vermilion and moss. No blue, purple, gradients, glow or glass treatment is present.
- Image quality and asset fidelity: the right panel and archive use six real team-owned field photographs with documented alt text. The map is functional local geographic data rather than a raster placeholder. Images use aspect-preserving crops and retain original source files outside the project.
- Copy and content: all visible place copy comes from the frozen, source-linked dataset. Corrections to the Shanghai district, Guangzhou title and Chongqing address are retained in the content layer.
- Icons and controls: the design does not require a third-party icon set; controls use explicit Chinese text labels. Focus outlines, selected states, keyboard events and reduced-motion behavior are implemented.

## Comparison history

1. P1 — The first browser capture showed the whole world and compressed all locations into East Asia. Root cause: the geographic bounds polygon used the wrong spherical ring orientation. Fix: reverse the ring, clip to the fixed viewport and add a projection-distance regression assertion. Post-fix evidence: `qa-desktop-1440x900-v2.png` and later final captures show only the specified East Asia extent.
2. P2 — All eleven labels collided around eastern China. Fix: labels now appear for the active phase, current event, active visit or selected location. Post-fix evidence: the final desktop capture shows only 乐山 and 成都 in the initial phase.
3. P2 — Mobile initially opened a 72vh detail drawer over the map. Fix: widths up to 767 px start with the drawer closed; selecting a 51 px-high phase location button opens the correct drawer. The 768 px tablet retains the specified closeable right overlay. Post-fix evidence: `qa-mobile-375x812-final.png`; browser interaction returned “乐山沙湾故居”.
4. P2 — The desktop phase list extended behind the timeline and “return to map” could hide the title below the sticky header. Fix: compact the editorial intro, reduce phase row height, and add responsive scroll margin. Post-fix evidence: all phase row bottoms are at or above the 692 px timeline boundary; browser-reported scroll position is 0 after returning to the map.

## Browser verification

- Primary interactions tested: select 求学赴日, jump to 1927 and confirm filter clearing, play one event, pause, open and close the mobile menu, select 乐山沙湾故居 from the mobile place list, and close the drawer.
- Responsive checks: 375×812, 768×1024, 1440×900 and 1920×1080.
- Horizontal overflow: none at all checked viewports.
- Console errors and warnings: none.
- Remaining P3: the production map deliberately uses clean Natural Earth coastlines instead of the concept image's decorative contour texture; this keeps labels and routes legible and avoids inventing a non-functional visual asset.

## Implementation checklist

- [x] Desktop composition matches the approved editorial map direction.
- [x] Core map, stage, timeline, playback and place interactions work.
- [x] Mobile and tablet have non-obscured initial map states and 44 px-plus equivalent location controls.
- [x] Real media, source links, alt text, focus states and reduced motion are present.
- [x] Tests, production build, console inspection and four viewport checks pass.

final result: passed
