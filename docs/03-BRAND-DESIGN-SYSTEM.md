# Brand and design system

**Status:** Working logo owner-selected. Palette, typography, layout and component specs are proposed defaults pending static visual approval. All design inputs have safe CMS overrides; security/operational states do not.

## Identity

- Full name: AASHRAYALAYA SEVA FOUNDATION. Short brand: Aashrayalaya. Proposed tagline: A place to belong. No separate generic ASF mark.
- Approved reference: `../assets/brand/approved-logo-reference.webp`, original 1376 × 768 reference presentation. Forest green letter A, roof and Himalayan silhouette; gold leaves and supporting green hand. Do not regenerate a new emblem or treat the entire board as a header logo.
- Production asset work: trace/rebuild with clean vectors, preserve composition, optical balance, gold/green relationships, exact wordmark; remove cream board, presentation caption and secondary corner mark. Verify owner approval and trademark similarity before permanent adoption. Export horizontal and stacked lockups, emblem-only, mono dark/light, SVG and PNG. Simplify tiny favicon from approved mark with permission. Use logo clear space at least 1/4 emblem width, no distortion, rotation, shadow or unapproved recolor. Wordmark must remain readable at header sizes; use compact lockup on mobile if needed.
- Brand adjectives: humane, calm, grounded, generous, quietly distinctive. Cultural influence through regional craft, values of seva and a restrained line motif. Inclusive, not explicitly devotional. No repeated emblems on every section; no ornate gold frames or royal/hotel styling.

## Color primitives

Logo reference analyzed from uploaded raster: predominant green roughly #1F4C37 / #1F4531; sampled cream around #F7F5E3; median selected gold pixels ~#AF985A. These are approximate raster-derived colors, not original brand vector values. Use the previous design discussion's near-matching primary #1F4A35 as practical default. Final vector artwork can define exact values.

| Primitive | Hex | Intent |
|---|---|---|
| pine | #1F4A35 | Primary |
| pineDeep | #132E23 | Dark story/footer |
| ivory | #F7F5E3 | Warm alternate background |
| canvas | #FBFAF6 | Main surface |
| sage | #DCE3D7 | Quiet section surface |
| ink | #202C24 | Primary text |
| mutedInk | #516159 | Secondary text |
| heritage | #AF985A | Decorative line/symbol only by default |
| terracotta | #A56149 | Occasional accent, not small light-on-light text |
| sandstone | #DCCCB5 | Organic neutral |
| border | #B4BDB2 | Decorative separators; not the only control boundary |
| controlBorder | #68796B | Accessible outline |
| white | #FFFFFF | Text on pine or background |
| error | #9A2C24 | Error text/icon, paired with text |
| warning | #815214 | Warning text/icon |
| success | #235B3A | Success text/icon |
| focus | #235EA0 | Distinct focus on light surfaces; contrasting light focus on dark |

### Semantic mapping (three-layer tokens)

Primitive values -> semantic role -> component reference; do not hardcode editable values in UI. Example: pine -> `action.primary.bg` -> `button.primary.bg`. Use scoped CSS variables generated from validated release theme. Component variants resolve semantic roles, not arbitrary classes from database. Dark section themes supply all pairs (surface, ink, muted, action, border, focus).

| Semantic pair | Light default | Dark variant |
|---|---|---|
| page/background | canvas | pineDeep |
| text/primary | ink | ivory |
| text/secondary | mutedInk | sage |
| primary/action | white on pine | pineDeep on ivory |
| secondary/action | pine on canvas, control border | ivory on pineDeep, ivory border |
| focus | focus + offset | white + dark offset |

Normal text >=4.5:1; large text >=3:1 (WCAG definition); UI boundaries/focus where required >=3:1; project prefers >=7:1 for key body text where practical. Validate all approved states, not only default colors. Gold is decoration, not fine copy. Photo overlays must meet contrast across crops; provide solid fallback and avoid text on unpredictable detail.

### Preliminary contrast calculation

Calculated using the proposed sRGB solid-color values (WCAG relative luminance; rounded to two decimals). This verifies the listed default color pairs only, not implemented components or full conformance.

| Foreground / background | Contrast ratio | Interpretation |
|---|---:|---|
| ink / canvas | 13.89:1 | Normal text AA; strong readability |
| mutedInk / canvas | 6.28:1 | Normal text AA |
| white / pine | 10.05:1 | Normal text AA |
| ivory / pineDeep | 13.26:1 | Normal text AA |
| sage / pineDeep | 11.10:1 | Normal text AA |
| pine / canvas | 9.62:1 | Normal text AA |
| focus / canvas | 6.32:1 | Strong contrast against this surface |
| controlBorder / canvas | 4.43:1 | Exceeds 3:1 non-text target on this surface |
| heritage / ivory | 2.56:1 | Decorative only; insufficient even for large text |
| error / canvas | 7.29:1 | Normal text AA |
| warning / canvas | 6.38:1 | Normal text AA |
| success / canvas | 7.65:1 | Normal text AA |

Repeat checks on actual rendered controls, theme variants, overlays, focus adjacency, interactive states and CMS overrides. Do not use this table as a substitute for the accessibility audit in 14.

## Typography and editorial structure

Proposed self-hosted variable fonts: **Newsreader** (headings/quotes, optical sizes if supported), **Source Sans 3** (body/navigation/forms/admin). Check OFL license and include license notices, subset Latin for English, WOFF2, only needed axes/weights. Fallbacks Georgia/serif and system sans. `font-display: swap` or carefully evaluated optional; reserve layout with fallback metrics. Avoid typography as raster text. No long italic paragraphs or all-caps body.

| Role | Mobile 320–767 | Tablet 768–1023 | Desktop >=1024 | Line-height |
|---|---|---|---|---|
| hero display | 42–52px | 56–74px | 76–104px | 1.02–1.12 |
| page H1 | 38–48 | 50–64 | 64–84 | 1.08–1.18 |
| H2 | 32–40 | 40–52 | 48–64 | 1.12–1.23 |
| H3 | 24–28 | 26–32 | 28–36 | 1.2–1.3 |
| body | 18 | 18 | 18–20 | 1.55–1.7 |
| controls/nav | 16–18 | 16–18 | 16–18 | 1.3–1.45 |
| caption | 14–16 | 14–16 | 14–16 | 1.4–1.5 |
| admin body | 15–16 | 15–16 | 15–16 | 1.45–1.6 |

Use `rem` and fluid clamp with min/max; never cap user browser zoom. Heading `text-wrap: balance` when appropriate; long content can wrap naturally. Main copy measure ~55–70 characters, avoid centered long paragraphs. Font size configuration is a global scale (e.g. 0.95–1.15 headings, body minimum 17px at default 16px root; relative text resizing remains possible). No forced text clipping or shrinking to fit. Admin content lengths warn rather than blindly truncate; test double-length strings.

## Grid and spacing

- 4 columns mobile, 8 tablet, 12 desktop; margin 20–24px mobile / 32px tablet / 48–80px desktop. At 320 CSS px allow 16px. Container max 1440px; prose max 68ch. Full-bleed assets intentional, text still aligned to grid. Breakpoints for layout, not device names alone; test container size.
- Base 4px units; token spacing 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 120, 144. Section pads mobile 48–72, tablet 64–96, desktop 80–128 (allow content to grow). No fixed 100vh content sections; hero uses min-height responsive, content can grow; svh only where appropriate.
- Corners 0–4px editorial images, 4–8px buttons, 8–12px functional admin dialogs. Avoid rounded card stacks; border/shadow only for grouping/interaction. Thin horizontal dividers, clear negative space, genuine hierarchy. Admin dense but readable.
- Motif: two offset contour lines derived from mountain/threshold shapes; used as divider, subtle edge crop or illustration, never behind body text. One motif per chapter; no repeating gold decorative badges.

## Components and states

| Component | Visual rule | UX/state requirement |
|---|---|---|
| Header | Compact approved lockup, neutral background, concise nav, prominent practical CTA | Skip link, visible focus, current route, no transparent illegible nav. Mobile menu with accessible button, Escape, focus restoration. Sticky only if it does not obscure anchors/focus. |
| Primary button | Pine fill, ivory/white text, quiet radius; arrow only for navigation where useful | >=44×44px target; hover/active/focus/disabled/loading; no delayed clicks, no motion-dependent feedback. |
| Secondary link | Underlined or otherwise distinguishable; concise label | Native anchor for navigation, button for action; meaningful accessible name. |
| Text field | Label above input; solid outline; readable placeholders optional | Required marker + instructions, auto-complete/inputmode, inline error and summary; retain entries on error. |
| Select/radio/checkbox | Native where possible; large label and hit area | Keyboard, clear selected/disabled, no color-only distinction. |
| Alert/status | Plain text with icon; color supplementary | Planned/available/closed status written explicitly; live region for submission result. |
| Service detail | Editorial row or split image/text, not a card grid | Heading, status, scope/limitation, link. Optional conceptual label adjacent to illustration. |
| Accordion | Accessible disclosure with title and chevron | Keyboard operable, content searchable; important info outside collapsed panels. |
| Gallery | Responsive editorial grid with captions; no auto carousel | Lazy image, dimensions; modal keyboard/Escape, next/previous buttons, focus return; optional simple list fallback. |
| Modal/drawer | Functional only; no theatrical transitions | Correct dialog semantics, focus trap, ESC unless destructive operation in progress, restore focus. |
| Admin table | Compact sortable table, clear column priorities, sticky header if useful | Loading/empty/error, pagination, filters, accessible names, text status, mobile list/detail fallback, role-scoped bulk actions. |
| Admin dashboard | Task queue and meaningful counts, no decorative fake chart | Operational actions first; aggregate only authorized data; no sensitive names on summary. |
| Admin editor | Content form and preview, field hints, no unnecessary color/glass | Unsaved status, save draft, validation errors, publish permission, history, mobile preview selectable. |

Public UI components are custom; admin leverage Payload native controls, selectively shadcn primitives for custom operational screens. Maintain public/admin separate theme scopes so editing site colors never makes admin unreadable. No new font or library for a single component.

## Graphics and photography

Real people with dignity, regional environment, warm natural lighting, documentary framing; not perfect synthetic smiles or overly expensive resort furniture. Use imagery only with appropriate rights and consent. Concept visuals clearly labeled where a reasonable user might think they depict actual facilities/residents. No real resident medical details. Icons simple 1.75–2px consistent stroke, from vetted icon set or custom where necessary; decorative icons hidden from assistive technology. See asset register in `08-ASSET-PRODUCTION.md`.

## Motion defaults

- Instant direct navigation, 150–220ms hover/press/focus effects, 220–320ms disclosure/drawer, 500–750ms selective image reveal, 600–900ms hero visual reveal. Avoid bounce and delayed form responses. Native CSS for simple state. GSAP for coordinated visual story. No custom cursor, marquee, fake loading screen or scroll takeover.
- Meaningful controls work immediately regardless of animation. Reduce Motion setting and OS preference both respected; most restrictive wins. See `07-MOTION-THREEJS.md`.

## Configurable design constraints

Global preset + page-level theme + approved section variant + bounded local overrides. Editor selects a palette role, font preset, density, alignment, image crop, focal point, spacing preset and allowed motion preset. Advanced authorized editor can alter primitive hex values and bounded scales; publish validator checks contrast, font bounds, required content and routes. No arbitrary CSS/HTML/JS. Component/layout IDs and meaning are versioned developer contracts. See `09-CMS-ADMIN.md`.
