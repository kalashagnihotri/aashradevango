# Homepage visual review

The later [Through the Door motion review](../motion-review/README.md) covers the model-free version. The scene frames below document the earlier visual review.

The current homepage was captured directly from the running site at [127.0.0.1:3000](http://127.0.0.1:3000/). Its CMS reads release **4**, schema 1, checksum prefix `72008d6b62ee` and motion preference `low`. The same release was active after the review. The full-page screenshots use the still version of The Shelter so that each page can be compared at a consistent scroll state.

| Homepage | Local preview | Desktop, 1440px | Mobile, 390px |
|---|---|---|---|
| Current | [Open](http://127.0.0.1:3000/) | [Full page](current-1440.jpg) | [Full page](current-390.jpg) |
| Threshold | [Open](http://127.0.0.1:3002/design/threshold) | [Opening](threshold-opening-1440.jpg) · [Full page](threshold-1440.jpg) | [Opening](threshold-opening-390.jpg) · [Full page](threshold-390.jpg) |
| Courtyard | [Open](http://127.0.0.1:3002/design/courtyard) | [Opening](courtyard-opening-1440.jpg) · [Full page](courtyard-1440.jpg) | [Opening](courtyard-opening-390.jpg) · [Full page](courtyard-390.jpg) |

Both previews require `LOCAL_DEMO=true`. To run from this checkout, use `./scripts/npm run dev -- --port 3002` and open the same routes. The pages compose the six narrative chapters in dedicated React components, with link destinations on the existing site. The CMS remains the source of the current homepage.

## Art direction

The incumbent has a legible opening and a thoughtful life gallery. Repetition across the middle chapters weakens the visual progression. In the screenshots, the purpose and care images look like thumbnails, and the main actions repeat with several visual weights.

**Threshold** puts the viewer at a doorway. The portrait fills the edge of the screen, the headline crosses into the quieter part of the valley, and the story returns to that doorway in The Shelter. The forest, parchment and warm timber palette lets the invitation and closing feel distinct. It has the more immersive opening. Its smallest supplied photo still limits the scale of the purpose chapter.

**Courtyard** starts with a wide typographic masthead, an arched portrait and a foothills plate with contours. An architectural elevation carries the doorway idea from the ochre mission chapter into a framed illustration, followed by the open composition of the life chapter and a centred closing. It reads faster on mobile and better accommodates independently commissioned photography. Antigravity also favoured Courtyard for its hierarchy and clarity, and identified the missing mobile chapter links and competing mission typography in the first render.

The browser critique led to the mobile menu, larger visible link areas, a separate mobile portrait caption, a simpler drawn motif, less contour detail near actions, clearer paragraph leading and a tighter grouping of the everyday-life copy and link.

## The Shelter

| Scroll beat | Threshold | Courtyard |
|---|---|---|
| Approach the foothills | [Frame](threshold-approach.jpg) | [Frame](courtyard-approach.jpg) |
| Cross through the open door | [Frame](threshold-crossing.jpg) | [Frame](courtyard-crossing.jpg) |
| Arrive by the benches | [Frame](threshold-welcome.jpg) | [Frame](courtyard-welcome.jpg) |

GSAP and ScrollTrigger drive the camera across one continuous Three.js world. The path, gabled door, tree canopies and benches change scale and position as the viewer moves through the opening. The rail reflects the current chapter. The live stage is full-bleed in Threshold and framed in Courtyard. A still-image toggle removes the renderer, and a still is automatic for mobile, reduced motion, data saving and unavailable WebGL. The preview scene is an illustrated study. Its material finish and the still's illustrated style should converge once an art direction is approved.

The individually composed image commissions are specified in [the asset briefs](asset-briefs.md). Supplied small photographs stay within their source widths in both layouts.

## Verification

- Chromium rendered both concepts at 320, 375, 390, 768, 1024, 1440 and 1920px without horizontal overflow or page exceptions. Desktop and mobile full-page images were inspected.
- Keyboard skip, mobile chapter links and Escape focus restoration, existing-page destinations, both three-beat timelines, still toggle, live reduced-motion changes, missing WebGL and render teardown were exercised.
- Axe reported no automated violations at 390 and 1440px in either concept. Impeccable's browser detector reported no findings at those widths after refinement.
- Type check, lint and the existing 18 tests passed. The final optimized local build completed successfully.
- Browser motion was tested with software WebGL. Actual device GPU performance, final image fidelity and owner visual approval remain open.

This is the visual review checkpoint. Neither concept has been published to the CMS or extended to other pages.
