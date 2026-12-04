# Motion design and Three.js specification

**Motion thesis:** quiet, organic and useful. Motion should create a sense of continuity, not demand attention. This is a charitable care website with elderly users; readability, control, performance and trust outweigh award-gallery spectacle. Build the static site first; motion is progressive enhancement. Use native scroll. No blocking preloaders, custom cursor, scroll interception, infinite marquees, audio autoplay, confetti or animation on every heading.

## Motion taxonomy and tokens

| Preset | Trigger / purpose | Default (proposed) | Reduced / mobile behavior |
|---|---|---|---|
| `none` | All content accessible immediately | No animation | Same |
| `micro` | Hover/press feedback | 150–220ms ease-out; 1–2px max movement; visible focus immediately | Color/instant state only; no hover on touch |
| `disclosure` | Menu/accordion/drawer feedback | 200–300ms, fast ease-out, interruptible | Instant; do not animate focus |
| `imageReveal` | One editorial image group becomes visible | 600–750ms opacity/transform or modest mask, once | Static image; no blur or delayed content |
| `headlineAccent` | Selected editorial emphasis, not routine headings | 500–700ms; optional line/underline reveal, text remains available | Static |
| `depth` | Slight illustrative landscape depth | <=16px translation on desktop, clamped; no layout changes | Off on touch/reduced motion by default |
| `shelterScene` | A single spatial story (below fold) | See scene ledger; scroll-linked visual only | Poster/still frame by default |
| `pageHandoff` | Optional subtle route transition after navigation | <=180ms, cancelable; do not delay route or focus | No transition |

Default easing: gentle deceleration (`power2.out`/`power3.out` or approved CSS equivalent); scrubbed progression linear, spatial mapping eased within keyframes; no spring bounce for this project. Keep durations in bounded registry, not arbitrary keyframe editor. Use CSS transforms/opacity for simple components; GSAP for timeline/scrub. Avoid animating layout, large blur filters, continuous repaint or blanket `will-change`. Respect pointer/hover capabilities.

## Homepage storyboard

| Chapter | Entry / visual beat | Scroll behavior | Content that must stay stable |
|---|---|---|---|
| H01 | Server-visible hero; image shifts from small crop to final frame or fades gently; contour line draws once | No forced intro; native scroll | Logo, heading, mission, CTA visible/operable immediately |
| H02 | Direct pathway links | Static | All nav and labels |
| H03 | One editorial photo reveal | Trigger near viewport entry, once; no replay on small scroll reversal | Mission copy and About link |
| H04 | Care list; optional image changes on explicit selection | No scroll-driven content replacement; selected item indicated in text | Services, limitations and state |
| H05 | Symbolic shelter scene | Desktop optional contained progression; mobile still, no pin | DOM heading, paragraph, CTA, disable motion control |
| H06 | One grouped gallery reveal; subtle crop depth if approved | No horizontal-scroll trap; gallery native | Photos and captions |
| H07–H10 | Forms/steps, support, trust and updates | Mostly static; small hover only | Readability and action affordances |
| H11 | Quiet closing line and optional motif | Single once-only reveal if useful | CTA and footer |

## Signature scene proposal — “The Shelter”

A small original paper/wood-like sculptural illustration inspired by the logo: gently layered lower-Himalayan contours, one open doorway/roof silhouette, a branch/leaf motif and soft warm light. It is an abstract symbol of shelter, **not** an architectural representation of the actual facility. A visitor sees a beautiful still first; an optional desktop enhancement reveals the depth of the layers as they scroll past. No avatars/residents, dramatic mountains claiming geographic accuracy, expensive simulated interiors or camera flight. Composition must match editorial palette and image language. One scene is sufficient; defer `build-threejs-scroll-worlds` unless a future approved concept truly needs spatial continuity.

### Scene ledger

| Beat (normalized progress) | Camera/object composition | Visual intention | Copy (DOM, outside canvas) |
|---|---|---|---|
| 0.00–0.25 | Wide orthographic or narrow-FOV framing of three layered contours; doorway already legible | Arrival, calm landscape | “A sense of home.” |
| 0.25–0.65 | Very modest lateral camera drift and layer separation; warm light reveals doorway interior | Depth and welcome | “Shelter is more than a roof.” |
| 0.65–1.00 | Settle into stable emblem-like composition; leaf rests; no loop | Resolve to belonging | “It is a place where every life matters.” |

Proposed 100–150vh total visual region on desktop; no hard mandatory pin. Prefer sticky artwork beside normal-flow text, with native ScrollTrigger start/end tied to region and <=1 viewport extra scroll. At small screens, zoomed layouts, touch, reduced-motion, save-data, no WebGL or insufficient performance, replace with a labeled still or static SVG. If sticky implementation traps focus, clips content or delays route access, remove pin. No copy changes that depend on progress; reading order and all story beats in ordinary DOM. Decorative canvas `aria-hidden`; if a control is offered, use a real accessible button (e.g., “Show animated illustration” / “Use still illustration”). Motion preference honored before loading the scene. Never add scroll hijacking just to match a demo.

### Technical contract (after approval)

- React client island dynamically imported below fold; server renders static poster with reserved aspect ratio and semantic caption. Canvas replaces/enhances poster only after ready; error returns poster. No Three.js import on other public routes/admin/forms.
- Prefer direct Three.js in a small isolated component for simple scene; consider React Three Fiber only if scene complexity demonstrates benefit. Do not include both wrappers or extra engine libraries by default. One renderer/camera, low-poly geometry, few materials, baked lighting or simple unlit/matte shading. No heavy bloom/post-processing; use compressed GLB if assets needed, KTX2/Draco only if budget evidence justifies decoder cost.
- One normalized conductor receives native ScrollTrigger progress; update camera/mesh transforms and render on demand or while visible/interpolating. Avoid React state update every frame. Cap DPR (desktop 1.5, capable mobile <=1.25 if enabled), resize correctly, stop when hidden/offscreen, pause on document visibility. Dispose geometries, materials, textures, renderer/render targets, listeners and RAF; handle context loss and cleanup on route change. No unbounded background loop.
- Scoped `useGSAP` / context and `matchMedia` for responsive/reduced preferences, register plugins once on client, cleanup triggers on unmount and dependency changes. Refresh after font/image readiness, layout variant changes and CMS preview updates; avoid continuous refresh. Use stable block IDs, no global selectors. Motion controller responds to live preference changes.
- Admin supports approved scene ID, poster, palette mapping, enable/disable, preset intensity `off/low/standard` (not arbitrary shader code), approved caption and section placement. Model changes are developer-controlled/approved asset process; fallback required. A disabled scene does not fetch JS/model.

## Budget and go/no-go

Project budgets (targets; measure in 14): optional scene assets <=800 KB compressed, additional lazy JS <=350 KB compressed target (measure actual; optimize or obtain exception); no scene assets in initial network waterfall. Scene first frame should arrive without disrupting scroll; keep 60fps target on capable reference desktop, degrade DPR/quality or stop below ~30fps sustained. Test low-end Android with static fallback and actual desktop profiler. Aim <100k visible triangles, <50 draw calls, textures typically <=1024px unless justified; GPU memory estimate and real profiling more important than these heuristics. Avoid duplicate animation ticker loops. Capture 10 route changes and confirm no growing active renderers/triggers. Do not promise FPS before measurement.

If 3D does not improve the narrative compared to still image, or violates accessibility/performance budgets, ship static/CSS/SVG instead and keep 3D as optional approved enhancement. That is success, not a failure of design ambition.

## QA and skills

- At G5 explicitly review animation with installed `review-animations` and `remove-animations` if available (manual invocation may be required). Every animation has purpose, trigger, duration, fallback, cleanup and acceptance evidence. Remove effects that cannot justify themselves. No skill's suggested preloader or rigid choreography overrides project policy.
- Test native wheel, keyboard PageDown/End, trackpad, fast scroll, reverse scroll, touch, resize/orientation, 200% zoom, route transitions, changing CMS content, motion toggle, prefers-reduced-motion, save-data when supported and no WebGL. No hidden copy, stuck pinned section, focus trap or unexpected horizontal overflow.
- Static DOM and poster screenshot must match design without motion. Capture before/after frame, performance trace and reduced-motion screenshot. Verify idle rendering stops. Browser QA uses Playwright, manual real-device tests, and targeted profile—not generated screenshots alone.
