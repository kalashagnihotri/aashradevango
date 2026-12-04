# AASHRAYALAYA — Motion design atlas and implementation brief

**Purpose:** supplement `docs/07-MOTION-THREEJS.md` and the existing implementation plan. This is an approved-for-review creative direction proposal, not a claim that these effects are already built. Preserve the working public routes, CMS, application workflows, authentication, security and donation gates. Implement a more distinctive public presentation. Do not rewrite the backend or redesign the approved logo.

## 1. Creative thesis and terminology

Make the site feel like an interactive editorial film: arrival, belonging, care, daily life and an invitation to participate. Scrolling should control composition and spatial narrative, not simply trigger the same entrance fade on every section. Use the existing Himalayan green, ivory, muted gold, restrained cultural details and human-centered imagery. Draw visual motifs from the roof, leaf and supporting hand in the approved logo. Keep actionable information, navigation and forms visible and predictable. No autoplay intro gate, scroll hijacking, fake impact numbers, invented facilities or unlabelled conceptual imagery.

The names below include established techniques (FLIP, clip-path, parallax, pinning, scrubbing, etc.) and descriptive names for custom effects. The user's terms “reft transition” and “froral scramble” could not be verified as standard technique names. Interpret the former as a possible rift/split or shared-element transition and the latter as possible floral fragment scatter/assembly or text scramble; do not assert that these are the exact referenced effects. If reference footage becomes available, use it to resolve the intended motion.

**Motion grammar:**
- Triggered = an animation starts when a section enters the viewport; scroll-driven = its playhead is derived from scroll position; direct manipulation = a user physically acts on a visible representation and receives immediate, incremental, reversible feedback.
- Scroll should be a meaningful control: reversing the scroll should normally reverse a scrubbed scene. A drag, click, keyboard command or tap should clearly move the object the user chose. Do not disguise decorative movement as direct manipulation.
- Design a strong final still composition first, then the beginning and intermediate states. Build choreography between compositions, not generic motion applied after layout.
- Change one dominant property family at a time (geometry, depth, type, imagery, color or position). Supporting motion should remain subordinate. Each section needs its own visual purpose and motion signature; repeated subtle entrances are fine as supporting effects.
- Use native scrolling and standard links. Do not force users to finish an animation to navigate or complete a form. Do not trap touch or wheel input. Short pinned chapters only, with useful content during the pin. Offer a visible reduce-motion control, honoring OS preferences by default. No cursor replacement or essential hover-only behavior.

## 2. Catalogue: 70 distinct motion techniques

This is a vocabulary, not a requirement to install 70 libraries or implement all 70 effects on one page. A technique may share primitives with others but creates a different visible outcome. Priority codes: **P** = proposed signature or strong supporting candidate for this project; **S** = selective/secondary; **L** = lab/reference only unless it proves useful. Mechanism names are guidance; select the simplest reliable implementation in the existing Next.js/React stack.

### A. Scroll structure and narrative choreography (01–10)

| ID | Technique | Visible behavior and scroll mapping | Implementation | Fit |
|---|---|---|---|---|
| 01 | Scrubbed timeline | Every scroll increment advances a scene; reverse scroll retraces the transformation. | GSAP timeline + ScrollTrigger `scrub:true` or modest smoothing; linear progress for directly controlled transforms. | P — Shelter, major chapter transitions |
| 02 | Pinned/sticky chapter | The composition stays in view briefly while related visual states evolve. | CSS sticky or ScrollTrigger pin; animate inner elements, not pin wrapper; provide normal-flow fallback. | P — one or two short chapters |
| 03 | Sticky split scrollytelling | A photo stays visible as meaningful copy chapters scroll; its crop or subject changes with the active chapter. | Sticky media, IntersectionObserver/ScrollTrigger, layered images. | P — care and facilities |
| 04 | Layered parallax | Near objects travel farther than distant hills, establishing apparent depth. | Separate transform layers using scroll progress; modest travel; no parallax on body text. | P — regional hero/transition |
| 05 | Horizontal scroll narrative | Vertical page scroll progresses through a horizontal row of editorial images. | Optional pinned track + translated inner strip; mobile uses normal stacked or native horizontal navigation. | S — life/gallery only |
| 06 | Stacked panel reveal | New panels enter over older ones, like turning a large editorial spread. | Sticky layers with defined stacking and transforms; avoid covering focused content. | P — care chapters |
| 07 | Scroll accordion | Active panel grows, inactive panels compress, and its illustration becomes prominent. | Grid/flex with transforms or measured FLIP; semantic disclosure controls remain available. | S — facilities selector |
| 08 | Chapter color progression | Background transitions from ivory to forest green and back at narrative boundaries. | Section-aware theme tokens; animate nonessential backgrounds; verify contrast at intermediate colors. | P — purpose to Shelter |
| 09 | MotionPath progress line | A small marker follows a hand-drawn contour or route as scroll progresses; the line itself can draw in. | GSAP MotionPathPlugin + SVG path/DrawSVGPlugin. | P — mission/journey |
| 10 | Velocity-responsive drift | A decorative photo layer skews or drifts slightly with scroll speed and settles when scrolling stops. | ScrollTrigger velocity sampled and clamped; quickTo/quickSetter with damping. | S — gallery decoration only; never distort faces/text |

### B. Masks, image reveals and scene transitions (11–23)

| ID | Technique | Visible behavior and scroll mapping | Implementation | Fit |
|---|---|---|---|---|
| 11 | Clip-path inset reveal | A photograph is uncovered by a moving rectangular crop, like a curtain; image can counter-scale. | `clip-path: inset(0 0 100% 0)` to `inset(0)` or overflow wrapper with transform. | P — hero or care introduction |
| 12 | Diagonal wipe | A diagonal edge sweeps across an image to unveil the next image or background. | Animated polygon with equal vertex count; two stacked image layers. | S — editorial transition |
| 13 | Aperture/iris reveal | Circular or elliptical opening expands to reveal a new composition. | `clip-path: circle()` / ellipse with fixed focal point; provide static fallback. | S — symbolic threshold |
| 14 | Arch/doorway mask | A doorway-shaped opening expands or travels to reveal the next chapter; geometry relates to logo. | SVG mask with animated path/scale; keep text in DOM. | P — Shelter arrival |
| 15 | Rift / split-panel transition | Two halves peel or slide apart to expose a new scene underneath. | Two clipped panels with independent translations, possibly perspective; no artificial pause. | P — one transition into Shelter |
| 16 | Shutter / blinds reveal | Vertical or horizontal strips open sequentially or together to unveil a photo. | SVG mask rects or clipped strips; stagger; preserve a single accessible image. | S — gallery |
| 17 | Tile/mosaic mask | A fullscreen image reveals through a coordinated grid of tiles. | SVG mask tile geometry or small CSS grid; cap layer count, not hundreds of DOM nodes. | S — photo collage |
| 18 | Organic contour wipe | A curved mountain-like silhouette sweeps across the page and introduces a new visual world. | MorphSVG compatible paths, SVG mask or translated fixed organic shape. | P — signature transition |
| 19 | Image slice reassembly | An image splits into horizontal/vertical bands that align as scroll advances. | Clipped bands sharing same image coordinates; stagger x/y offsets. | S — landscape only; don't fragment faces gratuitously |
| 20 | Soft gradient-mask dissolve | A new photo appears through a soft moving edge instead of an abrupt crossfade. | CSS/SVG gradient mask; test browser support and fallback. | P — low-intensity continuity |
| 21 | Image-in-image expansion | A framed photo grows from a small crop to a large immersive canvas; internal crop follows focal point. | FLIP or transform + clipping; dimensions measured once; animate inner media scale independently. | P — life/care bridge |
| 22 | Match-cut image transition | Similar framing or shape across two shots makes them appear connected as one replaces the other. | Precompose matching assets; controlled crossfade/wipe; CSS/GSAP. | P — landscape to home, editorial continuity |
| 23 | Shared-element route transition | The selected thumbnail visibly travels and grows into its detail page, reversing when returning where feasible. | GSAP Flip or native View Transition API after capability check; stable shared IDs; fallback on unsupported route types. | S — gallery/stories; no slow route gating |

### C. Typography and graphic composition (24–33)

| ID | Technique | Visible behavior and scroll mapping | Implementation | Fit |
|---|---|---|---|---|
| 24 | Masked line reveal | Headline lines emerge from invisible baseline masks, one after another. | SplitText line masks or CSS overflow wrappers; re-split after fonts/resize; preserve accessible text. | P — hero and purpose |
| 25 | Word-by-word emphasis | Words acquire color or weight as the reader scrolls through a short statement. | SplitText words or authored spans; color contrast remains readable before/after. | P — mission statement |
| 26 | Character stagger | Letters move a small distance into place in a coordinated sequence. | SplitText chars; short headline only; avoid splitting paragraphs and links. | S — decorative chapter heading |
| 27 | Text scramble / decode | Temporary glyphs resolve into a final label; visually resembles decoding. | ScrambleTextPlugin; show final accessible label immediately; single short effect, not body copy. | L/S — secondary labels only, can feel too tech-oriented |
| 28 | Sliced typography reassembly | Oversized text is divided into bands that come together on scroll. | Duplicate decorative text in clipped cells with translations; real semantic heading outside decorative copies. | S — one chapter label |
| 29 | Perspective text fold | Text rotates gently into view around a visual baseline, like opening a page. | CSS perspective + transform rotationX; keep end state flat and readable. | S — one chapter transition |
| 30 | Variable-font transition | Display font changes weight, width or optical size across a short scroll interval. | Supported `font-variation-settings`; measure and avoid layout shift; prefer decorative display text. | S — experimental emphasis |
| 31 | Oversized type slide / marquee | A large word traverses a composition or moves behind imagery. | Scrubbed x transform; static alternative; no endlessly moving important text. | S — quiet typographic interlude |
| 32 | SVG line drawing | A fine branch, contour or architectural outline draws progressively to connect story beats. | DrawSVGPlugin or dashoffset; stable dimensions; decorative aria-hidden SVG. | P — brand-derived motif |
| 33 | Botanical fragment assembly (custom “floral scramble”) | Leaf/petal silhouettes begin separated and rotate/translate into a coherent branch or shelter motif, then disperse gently. | A handful of SVG paths with deterministic transforms, GSAP stagger and optional MotionPath; avoid changing the logo itself. | P — mission or Shelter transition; decorative only |

### D. Grid, collage and photographic storytelling (34–45)

| ID | Technique | Visible behavior and scroll mapping | Implementation | Fit |
|---|---|---|---|---|
| 34 | Scroll grid collage assembly | Scattered photographs enter from different positions and settle into an intentional editorial collage. | Sticky composition + transforms on a few bounded items; stable end layout. | P — life section |
| 35 | Grid-to-fullscreen zoom | One photo expands to a dominant/full-bleed canvas while neighbors shift aside; reverse restores grid. | Flip.getState/Flip.from or scrubbed transform interpolation from measured bounds. | P — life-to-detail transition |
| 36 | FLIP layout reflow | Images or cards move continuously between grid, split and focus states rather than jumping on reflow. | GSAP Flip for discrete state changes; capture state before DOM mutation; scrubbed states require careful premeasurement. | P — gallery/facility selection |
| 37 | Sticky grid morph | Fixed image grid gradually changes spacing, scale and emphasis across scroll phases. | ScrollTrigger pin or sticky + relative transforms; no animated layout thrash. | P — everyday life |
| 38 | Counter-scrolling columns | Alternating photo columns drift in opposite directions at different speeds. | Group transforms, clamp travel; keep keyboard/DOM order logical. | S — gallery |
| 39 | Perspective grid | A photo grid tilts in 3D and gradually flattens into normal orientation. | CSS perspective and rotateX/rotateY; preserve focus and avoid extreme rotation. | L/S — one gallery experiment |
| 40 | Elastic / lag grid | Photo tiles trail movement by different small delays and settle together. | GSAP lag/ease or damped transforms; reduce motion and low-resource fallback. | S — gallery; restrained |
| 41 | Polaroid fan / photo stack | Overlapping photographs fan out or reorder as scroll progresses. | Positioned layers, rotation and translation; reveal captions outside the stack. | P — life or volunteer chapter |
| 42 | Filmstrip progression | A sequence of images moves through a frame to show daily life in a recognizable order. | Native horizontal scroll with accessible controls or bounded scrub timeline. | S — life detail |
| 43 | Thumbnail constellation | Discrete photos drift into a larger compositional arrangement, connected by a subtle line or shared rhythm. | Relative absolute layers within reserved scene bounds; transforms + SVG. | S — volunteer/stories |
| 44 | Grid puzzle reveal | Neighboring grid items move toward/away from a selected image while a mask fits the gaps together. | GSAP transform + polygon clip-path; tap/keyboard selection equivalent to hover. | S — facility/gallery preview |
| 45 | Depth-layered zoom | Background and foreground images scale at different rates so the visitor appears to travel between them. | ScrollTrigger scrub, multiple masked layers, fixed origins; no WebGL required. | P — cinematic introduction or Shelter approach |

### E. Spatial motion, walkthroughs and Three.js (46–57)

| ID | Technique | Visible behavior and scroll mapping | Implementation | Fit |
|---|---|---|---|---|
| 46 | Cinematic camera dolly-in | The camera moves closer to a doorway or object; perspective changes as geometry passes by. | Three.js camera position from timeline/path; camera target tracked separately; not merely scaling a flat poster. | P — Shelter |
| 47 | Walkthrough / threshold crossing | Scroll carries the camera along a defined path from landscape through an open threshold into a warm interior/world. | CatmullRomCurve3 or sampled keyframes; normalized scroll parameter; avoid geometry clipping; choose conceptual environment, not a fake real tour. | P — signature experience |
| 48 | Camera truck / orbit | Camera moves sideways or partially around an object to reveal depth and shape. | Camera position/target tween or curved path; no disorienting full rotations. | S — Shelter detail |
| 49 | Focus and depth transition | Focus shifts between foreground and distant object as the camera advances. | Light depth-of-field shader/post-process only if budget allows; simpler compositing otherwise. | S — optional atmospheric layer |
| 50 | 3D layer separation | Sculptural hill layers start close together, then spread in Z-space as the viewer approaches. | A few mesh groups with deterministic transforms; lighting/shadow and parallax define depth. | P — Shelter |
| 51 | Door-opening interaction | A visible door opens on scroll or explicit interaction and reveals the next symbolic scene. | Rotate a mesh about its hinge/pivot; keep accessible DOM button and keyboard equivalent. | P — Shelter as narrative or optional click |
| 52 | Scene-to-scene match transition | A 3D doorway aligns with a matching HTML image boundary before the site returns to ordinary content. | Shared projection/focal point and controlled mask/crossfade; keep one active canvas. | P — Shelter exit |
| 53 | Shader displacement reveal | A photo or texture materializes via an organic distortion field. | GSAP animates shader uniforms; cap distortion so people remain recognizable; CSS mask fallback. | S — landscape, texture only |
| 54 | Shader ripple / refractive interaction | Pointer/tap creates a subtle localized wave over a nonessential visual plane. | Raycaster or normalized pointer UV -> shader uniforms, bounded decay. | L/S — optional noncritical visual |
| 55 | Noise / gradient texture transition | Two visual surfaces blend using a soft procedural mask instead of hard cutting. | Shader noise threshold or CSS/SVG equivalent; minimize texture/GPU cost. | S — landscape-to-Shelter |
| 56 | Particles / drifting leaves | A few softly animated leaves or dust-like points add atmosphere and respond to scene progress. | Instanced mesh or points with capped density, demand render; pause offscreen. | S — only within Shelter |
| 57 | Interactive object exploration | The user drags to rotate or clicks a hotspot to explore a clearly visible symbolic object, with immediate feedback. | Three.js raycasting or OrbitControls configured not to steal normal scroll; keyboard/buttons reset and navigate. | S — optional separate exploration mode |

### F. Direct manipulation and gesture-driven interaction (58–64)

| ID | Technique | Visible behavior and interaction mapping | Implementation | Fit |
|---|---|---|---|---|
| 58 | Draggable photo strip | Photographs follow the user's finger/pointer directly and settle at the chosen item. | Native scroll-snap first; GSAP Draggable if needed; previous/next buttons and keyboard. | P — gallery/detail |
| 59 | Drag-to-pan collage | A visible canvas follows dragging in two directions, with bounds and easy reset. | Pointer events or Draggable, capture/release correctly; no infinite scroll trap. | S — optional gallery exploration |
| 60 | Expand-on-select accordion | Selecting a service expands the same element into a detailed view, while the other objects move aside. | Semantic buttons, state, Flip or CSS transitions; instant readable fallback. | P — care selector |
| 61 | Slider-controlled comparison | Drag a handle across two conceptual states or images to adjust the visible boundary; reversible and exact. | Native range input + mask/clip; keyboard support and labels. | S — design concepts only; no fake before/after impact |
| 62 | Magnifier / interactive crop | Pointer or touch zooms a meaningful image region, with explicit close/reset. | Transform origin and controlled scale; optional buttons; do not block normal page zoom. | S — gallery detail |
| 63 | Pointer-responsive tilt | A decorative plane tilts slightly toward the pointer and returns on exit. | Bounded pointer position -> transform or GSAP quickTo; disable touch/reduced motion. | S — decorative object only |
| 64 | Drag reorder / live resize in CMS | Visible content blocks move with the editor's action and the preview changes immediately; undo restores prior state. | Existing CMS components plus keyboard reorder actions, numeric size inputs, draft/undo and validated tokens. | P — admin direct manipulation, not public gimmick |

### G. Supporting navigation, continuity and feedback (65–70)

| ID | Technique | Visible behavior and interaction mapping | Implementation | Fit |
|---|---|---|---|---|
| 65 | Animated chapter indicator | Small marker shows meaningful chapter progress, with accessible navigation to each section. | Derive active chapter from scroll; CSS transform/SVG; normal anchor links. | S — if useful, not an intrusive progress bar |
| 66 | Adaptive navigation contrast | Header color and selected state transition when crossing light/dark sections. | IntersectionObserver or section state with CSS tokens; test contrast throughout. | P — public chrome |
| 67 | Menu overlay reveal | Navigation opens with a controlled mask or panel translation and closes without delay. | CSS/GSAP timeline; focus management, Escape, keyboard support. | S — mobile/menu |
| 68 | Tactile button feedback | Press produces a slight displacement, color or scale response; focus remains clear. | CSS transitions; no cursor magnetism required; keep visible labels and touch targets. | P — all functional actions |
| 69 | Reversible modal/detail transition | Selected photo or card expands into a dialog and returns to original context on close. | FLIP where stable, otherwise CSS; accessible dialog, focus return, Escape. | P — photo gallery |
| 70 | Form status / state transition | Submit, error, saving and success states change clearly, with minimal nonessential motion. | CSS + accessible status announcements; keep errors next to inputs; never hide failures behind motion. | P — forms/admin |

## 3. Aashrayalaya motion storyboard: recommended starting implementation

Do not ask the model to choose randomly from the atlas. Use the following provisional choreography as a concrete direction. Refine against the rendered page and current content/asset inventory. Each chapter has a different dominant visual mechanism, and only the signature chapter needs WebGL.

| Chapter | Primary effect | Secondary effect | Intended result |
|---|---|---|---|
| Arrival / hero | #11 masked portrait reveal + #24 masked line typography | #04 layered foothill depth, #66 adaptive header | Beautiful composition from first paint; headline and primary actions immediately usable. Portrait reveal is clearly visible but ends cleanly. |
| Purpose / seva | #25 word emphasis + #33 botanical fragment assembly | #32 line drawing | The brand motif assembles into a branch-like graphic that frames the mission, leading naturally toward shelter. No paragraph decoding. |
| Transition into Shelter | #15 rift or #18 organic contour wipe (choose one) | #08 background progression | The page visibly changes from warm editorial imagery into a continuous spatial world. |
| The Shelter | #46 dolly + #47 threshold walkthrough + #50 layer separation | #51 door opening, #52 match transition | The visitor controls an original symbolic 3D journey; not a rotating miniature in a card. |
| Care / facilities | #03 sticky split scrollytelling or #60 expandable facility selection | #21 image expansion | Different care themes are readable, and the user can select them without waiting for scroll. Do not imply operational services that are not confirmed. |
| Life / community | #34 collage assembly -> #35 grid zoom | #41 fan or #38 column drift (choose one), #36 FLIP | A collage has a coherent beginning, focus and final arrangement. Clicking a photo expands into a meaningful detail, when available. |
| Support / invitation | #20 soft mask dissolve + #32 motif drawing | #68 button feedback | Visual calm returns. Donation/admission availability remains governed by operational gates. |
| Gallery detail | #58 draggable strip + #69 reversible detail transition | #23 shared-element transition only if route support is robust | Direct manipulation, optional keyboard controls and easy return. |

A reasonable initial desktop target is **five to seven visually distinct motion families across the homepage**, with roughly 8–12 selected effects and supporting microinteractions, not 70. The point is visible variety, not a numerical quota. Keep secondary pages simpler. Admin pages use direct manipulation and functional feedback, not cinematic scrolling.

### Example progress storyboard — The Shelter (original concept, not a real facility model)

| Normalized local scroll progress | Screen composition | Motion |
|---|---|---|
| 0.00 | Wide layered hill scene; doorway identifiable at distance; short title/skip available | Scene matches the preceding organic mask. Camera stable and assets ready; no blocking load screen. |
| 0.20 | Foreground hills slide past; doorway becomes focal point | Dolly along curved path; foreground/background layers separate by different amounts. |
| 0.45 | Camera approaches the threshold | Camera target and opening geometry align; restrained light transition. |
| 0.65 | Door opens; warm light and symbolic landscape beyond become visible | Hinge rotation + camera advancement; no physically misleading depiction of the actual home. |
| 0.85 | Camera reaches/crosses the threshold; composition settles | Depth, framing and colors move toward next editorial section. |
| 1.00 | Return to normal page flow and a readable editorial image/copy | Match boundary to next HTML image or background; canvas stops rendering when no longer needed. |

Prototype a desktop scroll span around 1.5–2.5 viewport heights of *additional* travel (tune by visual review; do not create a five-screen empty scroll trap). Use one normalized progress source for camera position, target, door, hills and overlays. A little easing per beat is acceptable, but the scene must visibly follow scrolling in both directions. At intermediate points, motion should change the actual framing substantially — not simply `scale(1.012)` to `1`. On mobile use a much shorter native-flow version, poster-based layered transitions or an optional explicit interactive scene. Reduced-motion shows a still poster and all meaningful text; no fake tour.

### Example progress storyboard — photo collage

| Progress | Behavior |
|---|---|
| 0.00 | Three to five photos are visible in a deliberately staggered composition; headline and captions available. |
| 0.25 | Foreground tiles travel distinct paths and settle into asymmetrical grid; no arbitrary rotation of portraits. |
| 0.50 | An editorial focal photo becomes dominant; neighboring tiles shift aside. |
| 0.75 | The focal image expands toward a full-bleed crop while related text becomes readable. |
| 1.00 | Final image/collage settles into ordinary page flow. On selection the image can enter a detail dialog and return to original context. |

Use high-resolution individual images for major surfaces. Do not use a tiny sheet crop for a fullscreen photo or upscale it to claim quality. If missing, use a suitable existing high-resolution hero image or a clearly identified conceptual graphic; record exact missing asset dimensions and desired focal point.

## 4. Technical architecture and guardrails

### Choose the right engine

| Engine | Use |
|---|---|
| CSS transitions, transforms, sticky, native scroll-snap | Simple interactions, static layouts, everyday feedback and accessible carousel fallback. |
| GSAP core + ScrollTrigger | Complex coordinated timelines, scroll progress, pinned chapters, reveal masks and transitions. |
| GSAP Flip | State-to-state layout transitions; not a replacement for a continuous camera. For scroll-driven layout interpolation, premeasure endpoints and animate transforms without repeatedly measuring layout. |
| GSAP SplitText | Only headlines/short labels; responsive splitting and accessibility. Use supported version APIs and revert on unmount. |
| GSAP ScrambleTextPlugin | Short decorative reveal only, if design fit proven. |
| GSAP DrawSVGPlugin / MorphSVGPlugin / MotionPathPlugin | Contour paths, botanical and arch masks, small graphic motifs. |
| GSAP Draggable / InertiaPlugin | Explicitly draggable experiences where native scrolling is insufficient. |
| Three.js | One cinematic scene with real perspective, lights, meshes and camera path; optionally one shared shader plane inside that scene. No mandatory 3D on every page. |
| Browser View Transition API | Optional route or DOM transitions if supported by current framework/browser; normal navigation fallback. |

Do not add a library just to obtain one minor effect. GSAP's current documented installation uses the public npm package and includes plugins; check installed version and imports. Use current stable APIs and inspect the existing lockfile. If ScrollSmoother/Lenis is proposed, evaluate whether it materially improves input quality; **native scrolling is the default** and do not combine multiple smooth-scroll systems.

### Structure and lifecycle

- Inspect `src/motion/editorial.ts`, `src/motion/scene.ts`, `src/motion/Shelter.tsx`, `src/ui/Content.tsx`, `src/ui/Picture.tsx`, `src/ui/Chrome.tsx`, `src/app/(site)/editorial.css`, `src/cms/types.ts`, and the existing project paths. Verify paths against actual checkout rather than inventing files. Preserve current rendering contracts; add explicit chapter variants where layouts demand it.
- Create a small typed motion registry, separating section-specific compositions from reusable primitives. Example IDs: `hero-mask`, `purpose-botanical`, `contour-wipe`, `shelter-walkthrough`, `care-sticky`, `life-collage`, `life-grid-zoom`, `gallery-expand`. Avoid hundreds of generic knobs or arbitrary admin-supplied JS/CSS/shaders.
- Use `useGSAP` / `gsap.context` or equivalent scoped cleanup. Register only plugins needed by the route. Clean up triggers, timelines, media queries, pointer listeners, observers, SplitText instances and render resources on route changes and CMS preview re-renders.
- For responsive layouts, measure once after fonts/images settle, refresh on meaningful changes, use `gsap.matchMedia` for responsive/reduced-motion branches, and avoid per-frame layout reads/writes. Do not animate pinned wrapper geometry; animate its children. Reserve image/canvas dimensions to avoid CLS.
- Use only one progress authority per pinned chapter; coordinate CSS/DOM and Three.js with that normalized value, rather than competing scroll listeners. Use transforms and opacity where possible; masks/shaders require profiling and appropriate fallback. Keep body content static and accessible in DOM.
- Lazy-load Three.js, create one active renderer/canvas, cap device pixel ratio (start around 1–1.5 on moderate devices, tune measured quality), use lightweight geometry and textures, pause or render on demand offscreen, handle WebGL failure/context loss, release geometries/materials/textures/render targets/listeners. Avoid unnecessary post-processing and continuous animations.
- Existing CMS controls: verify live published theme and release, not just source/seed. Replace overly conservative `motion: 'low'` default for standard-capable local preview with the appropriate supported standard/cinematic preset after validating the enum and publishing workflow. Keep explicit reduced/off controls. Do not silently change production operational availability. Configuration must support per-section approved presets, limited intensity, enabled/disabled, responsive overrides, and static fallback; invalid settings revert safely.

### Accessibility and performance

Maintain WCAG 2.2 AA target and adopt reduced-motion support even though WCAG 2.3.3 is AAA. Also meet applicable pause/stop/hide and dragging alternatives. OS `prefers-reduced-motion` and site control disable nonessential scale, parallax, pinning, displacement, typography scramble and camera movement; allow readable static content and ordinary focus/scroll. Do not require drag alone: buttons/keyboard should achieve equivalent outcomes. Preserve DOM reading order, focus, zoom, touch target sizing, high contrast and accessible labels. Do not hide text by default before hydration; enhancement must progressively upgrade visible content. No flashes, extreme shake, endless autoplay or scroll interception. No important content trapped in canvas.

Measure existing performance baselines, then compare after each motion chapter. Aim for responsive 60fps on typical hardware where feasible; adapt on weaker devices. Target LCP <=2.5s, CLS <=0.1 and INP <=200ms at p75 in field data when available; local tests are proxies, not proof of field metrics. Keep critical content fast even if scene fails. Profile render cost rather than claiming frame rate. Motion must not impair forms or navigation.

## 5. Prototype and acceptance workflow

1. Capture current homepage screenshots (desktop/mobile) and short scroll recording if supported. Inspect actual published CMS release, current motion level, assets and existing route behavior.
2. Review live reference demos in Section 6, not just README descriptions. Study actual choreography and identify the effect types; do not copy site designs, images or code wholesale without checking license.
3. Create a dev-only isolated motion lab or preview routes with three high-quality experiments: organic/rift transition + botanical assembly; sticky collage -> FLIP/zoom; Three.js walkthrough. The lab is a tool to compare motion, not a production route. No need to implement all 70.
4. Integrate the strongest prototypes into the existing homepage storyboard. Keep the visual direction cohesive. Prefer a few high-impact moments over constant distraction; use polished still compositions.
5. Use Playwright to collect fixed scroll-progress screenshots at 0/25/50/75/100% for each major scene, plus reverse-scroll check. Scroll recording/video if tooling permits. Test quick scroll, resize, orientation change, route navigation, back/forward, CMS preview content changes and repeat visits.
6. Compare desktop 1440, tablet 768, and mobile 390/320. Test keyboard, touch, slow device, reduced motion, no WebGL, no JS where meaningful, and dynamic content. Ensure no horizontal overflow, hidden text, scroll dead zones, hydration jumps, or broken focus. Run type/lint/build and existing workflow tests. Never claim visual quality because tests pass alone.
7. Produce a concise before/after report: effect name/ID, actual location, why it supports content, implemented mechanism, viewport variants, motion reduced behavior, test evidence, unresolved asset gaps. Show live preview and actual screenshots/recordings. Preserve backend and publish only after owner review; no production deployment.

**Visual acceptance:** at least the signature scene, organic/botanical transition, collage transformation and interactive expansion are visibly distinct; the camera moves through real spatial composition; the user can control and reverse scrubbed scenes; the homepage has readable still states and deliberate art direction; motion is not merely recurring 8–14px fades. Don't choose gratuitous effects to meet a count. If an effect cannot be made beautiful, reliable and accessible, simplify it or replace with another catalogue technique.

## 6. Verified public learning references (use actual demo links on each page)

- GSAP ScrollTrigger — scrub, pin, snap, callbacks, responsiveness: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- GSAP plugin index and installation: https://gsap.com/docs/v3/Plugins/ and https://gsap.com/docs/v3/Installation/
- GSAP Flip — transitions between layout states: https://gsap.com/docs/v3/Plugins/Flip/
- GSAP SplitText — responsive text splitting, masking, screen reader support: https://gsap.com/docs/v3/Plugins/SplitText/
- GSAP ScrambleText: https://gsap.com/docs/v3/Plugins/ScrambleTextPlugin/
- GSAP DrawSVG: https://gsap.com/docs/v3/Plugins/DrawSVGPlugin/
- GSAP MotionPath: https://gsap.com/docs/v3/Plugins/MotionPathPlugin/
- Official GSAP plugins agent skill: https://github.com/greensock/gsap-skills/blob/main/skills/gsap-plugins/SKILL.md
- Codrops creative GSAP demos: https://tympanus.net/codrops/hub/gsap-highlights/
- Scroll-driven sticky grid composition: https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/
- Scroll-driven SVG masks: https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/
- Layered zoom and depth: https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/
- Cinematic 3D scroll/camera direction: https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/
- Animated grid and clip-path preview: https://tympanus.net/codrops/2025/05/27/animated-product-grid-preview-with-gsap-clip-path/
- Grid zoom into detail: https://tympanus.net/codrops/2021/12/01/grid-zoom-layout/
- Perspective grids: https://tympanus.net/codrops/2023/08/03/on-scroll-perspective-grid-animations/
- Column and row transforms: https://tympanus.net/codrops/2023/08/15/on-scroll-column-row-animations/
- Sliced text: https://tympanus.net/codrops/2023/12/05/on-scroll-sliced-text-animation/
- Gallery with parallax and FLIP: https://tympanus.net/codrops/2026/07/30/building-an-infinite-gsap-scroll-gallery-with-parallax-and-flip-transitions/ (study shared-element continuity, not mandatory infinite scrolling)
- Shader ripple, reveal and blur: https://tympanus.net/codrops/2025/10/08/how-to-animate-webgl-shaders-with-gsap-ripples-reveals-and-dynamic-blur-effects/
- WebGL gallery with shared image page transitions: https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/ (adapt concepts to existing Next.js; do not switch frameworks)
- Creative development demo hub: https://tympanus.net/codrops/hub/
- Three.js docs: https://threejs.org/docs/
- Shneiderman's direct manipulation principles: https://www.cs.umd.edu/users/ben/about.html
- MIT interaction styles and learnability: https://designftw.mit.edu/lectures/learnability/
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- W3C animation from interactions (AAA): https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions

The tutorial pages and documentation above describe the techniques. These are implementation references, not a claim that every demo was personally executed or that its source may be copied without reviewing the license. The project-specific choreography, custom effect names and numerical targets are design recommendations, not findings from those sources.

## 7. Skill routing and Antigravity

Codex owns overall creative composition, motion storyboard, Three.js camera choreography, shared motion registry and final integration. Load only the relevant installed skills: `gsap-scrolltrigger`, `gsap-timeline`, `gsap-plugins` (if installed; official skill covers FLIP/SplitText/SVG/Draggable), `gsap-react`, `gsap-performance`, cinematic-scroll-storytelling, relevant Three.js skill, and motion review/critique as needed. Confirm actual skill names/versions; use official docs for unavailable skills instead of blindly installing more. Use Impeccable/primary frontend-design skill for meaningful design critique, not every change.

Delegate bounded independent experiments, masked SVG prototypes, collage math, screenshot automation and accessibility verification to `agy` when installed/authenticated and permitted. Give only relevant rows and section constraints, not the full atlas or complete conversation. Isolate changes by worktree/branch; do not share credentials or applicant data; never edit the same files concurrently. Review delegated code/diffs and actual motion before integrating. Do not let secondary agents invent contradictory styles. No repeat full project implementation, no production deployment. If CLI unavailable or quota-limited, proceed in Codex with the existing plan.

## 8. Copy-ready task instruction for Codex

Read `AGENTS.md`, current `docs/18-STATUS.md`, the relevant homepage and motion specification, and this atlas selectively. The public website still feels static. Implement a creative motion redesign of the existing homepage, not a backend rewrite or another minor fade/slide pass. Prioritize the concrete storyboard in Sections 3–5: clip-path hero, botanical motif assembly, rift/organic mask chapter transition, a genuine scroll-controlled Three.js threshold walkthrough, sticky care storytelling, an evolving grid collage with shared-element/FLIP expansion, and accessible direct manipulation on interactive gallery elements. Use native scroll, meaningful reversal, strong intermediate compositions, asset quality and reduced-motion/static fallbacks. Preserve truthful content, CMS editing contracts, operational gates and all working forms. Verify the actual published configuration. Review reference demos and prototype three core effects in isolation before integrating. Use Codex for the main choreography and agy for bounded independent prototypes/tests where available. Do not implement all 70 effects. Provide actual before/after screenshots and scroll-progress captures or recording, test results, local preview and an honest list of gaps. No production deployment. Stop at the polished homepage for owner review before propagating motion to other pages.
