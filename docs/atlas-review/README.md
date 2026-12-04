# Through the Door · Motion atlas review

[Open the redesigned homepage preview](http://127.0.0.1:3000/design/journey) · [Open the local motion lab](http://127.0.0.1:3000/design/motion-lab) · [Watch the scrolling walkthrough](walkthrough.mp4)

The [motion atlas](../20-MOTION-DESIGN-ATLAS.md) is copied from the supplied file. The lab isolates the branch and organic split, the spatial walkthrough, and the collage. The same components are integrated into the homepage preview. Both routes require local demo mode.

## Browser evidence

| Composition | 0% | 25% | 50% | 75% | 100% |
|---|---|---|---|---|---|
| Portrait aperture | [0](arrival-0.jpg) | [25](arrival-25.jpg) | [50](arrival-50.jpg) | [75](arrival-75.jpg) | [100](arrival-100.jpg) |
| Botanical assembly and rift | [0](branch-0.jpg) | [25](branch-25.jpg) | [50](branch-50.jpg) | [75](branch-75.jpg) | [100](branch-100.jpg) |
| Spatial doorway crossing | [0](shelter-0.jpg) | [25](shelter-25.jpg) | [50](shelter-50.jpg) | [75](shelter-75.jpg) | [100](shelter-100.jpg) |
| Collage into a single photograph | [0](collage-0.jpg) | [25](collage-25.jpg) | [50](collage-50.jpg) | [75](collage-75.jpg) | [100](collage-100.jpg) |

- Before the atlas pass. [Published homepage, desktop](before-published-1440.jpg) · [Published homepage, mobile](before-published-390.jpg) · [Previous Journey, desktop](before-journey-1440.jpg) · [Previous Journey, mobile](before-journey-390.jpg)
- Compact layout. [390px](mobile-390.jpg) · [320px](viewport-320.jpg) · [768px](viewport-768.jpg)
- User-selected image. [Desktop dialog](gallery-dialog.jpg) · [Mobile dialog](mobile-dialog.jpg)
- Fallbacks. [Desktop reduced motion](reduced-1440.jpg) · [Mobile reduced motion](reduced-390.jpg) · [Shelter with WebGL unavailable](no-webgl.jpg)

## Choreography

| Chapter | Selected atlas techniques | What the visitor can see and control |
|---|---|---|
| Arrival | 01, 11, 24 | Scroll unfolds the existing portrait aperture. The second headline enters through a line mask. Returning up the page closes the aperture. |
| Purpose and transition | 15, 25, 32, 33 | Seven leaves move into a branch while the stem draws. A short phrase gains emphasis. The curved panels then separate to expose the foothills image and the darker Shelter palette. |
| The Shelter | 46, 47, 50, 51 | One scroll position steers a perspective camera along a curved path, swings the door on its hinge, separates ridge layers, and warms the scene after the crossing. |
| Care | 03, 60 | The illustration stays alongside the care themes at wide widths. Selecting a theme changes the illustration directly. Each theme's information is always readable. |
| Daily life | 34, 35, 36, 58, 69 | The scattered photos settle and the center plate expands as its neighbors clear the frame. Selecting a photo uses FLIP fitting into and back from the detail dialog. The compact layout uses a native swipe strip with previous and next controls. |
| Invitation | 32, 68 | Contours draw once behind the invitation. The links stay in the ordinary reading and focus order. |

The walkthrough depicts a symbolic illustrated doorway and valley. The real published homepage retains revision 4 and its photo-based Shelter. The atlas preview uses the supported `standard` motion level. The existing CMS still supplies the published site's `low` setting, per-section controls, and release history.

## Reference and refinement

I ran the upstream SVG blinds and Grid Zoom demos in Chromium from their checked-in source. The hosted pages returned a browser challenge in this environment. The blinds opened as progress increased and closed on return. The selected grid image moved and enlarged with its detail view. The atlas implementation uses an original curved split and original Aashrayalaya compositions. [SVG mask demo source](https://github.com/Hiro-kiii/Scroll-Transition/) · [Grid Zoom demo source](https://github.com/codrops/GridZoom/)

The references for nested motion beats and controlled depth informed the lab sequence. The implementation uses native scrolling and existing project GSAP plugins. [Sticky Grid Scroll](https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/) · [Layered zoom](https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/) · [Cinematic camera paths](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/) · [GSAP Flip](https://gsap.com/docs/v3/Plugins/Flip/)

Antigravity drafted the folded hillside geometry in isolation and reviewed seven rendered states. Browser inspection led to a longer doorway beat, additional separation between the mission headline and the photograph, and a close control over the compact photo dialog. The official `gsap-plugins` guidance is installed in the project's agent skills.

## Verification and asset decisions

The dedicated Journey browser suite checks 320, 375, 390, 768, 1024, 1440, and 1920px widths. It covers progress reversal, direct care and photo selection, touch swiping, orientation and resize, keyboard focus return, the page motion switch, reduced motion, axe scans, no-JavaScript reading, and the static WebGL fallback. Run it with `./scripts/npm run qa:journey` and set `JOURNEY_CAPTURE_DIR` to collect images. All 18 existing logic and workflow tests and the 100-check local browser suite passed on the integrated build.

The symbol uses low-polygon geometry, a capped render resolution, and draws on demand. The viewport keeps a static labelled image on compact screens, in Still view, and when WebGL is unavailable. Chromium's software renderer verified camera and fallback behavior. Physical mobile GPU performance and field web vitals remain unmeasured.

A local optimized Chromium sample at 1440 × 900 recorded 1.04s LCP and 0.004 CLS on the published homepage, and 0.82s LCP and 0.014 CLS on Journey. The Shelter loaded about 140 KB of additional encoded JavaScript when approached. A simulated 2 GB device received the still and required no canvas. The lab-to-Journey navigation, browser back, and browser forward worked in that run.

Two existing images limit the full-size art. The rift uses the original 699px foothills plate, capped at that display width; commission an approximately **2400 × 1350px** landscape with the lit ridge on the right and a darker foreground on the left. The collage uses a 1122 × 1402px portrait; a dedicated **2000 × 1250px** daily-life landscape composition with its subject in the center-right would give the enlarged frame a less aggressive crop. Continue identifying all generated imagery as concept illustrations.
