# AASHRAYALAYA SEVA FOUNDATION
# Aashrayalaya Studio — Admin UI/UX & Functional Design Specification

**Document:** 21-ADMIN-DESIGN-SPECIFICATION.md  
**Status:** Proposed implementation specification; inspect existing implementation first.  
**Version:** 1.0  
**Scope:** Visual website administration, content management, public submissions, foundation operations and system administration.  
**Language:** English.  
**Audience:** Codex (lead engineer), Antigravity (bounded implementation tasks), frontend designers, engineers and foundation administrators.

---

## 0. How to use this document

This is the consolidated admin design specification for Aashrayalaya Seva Foundation. It turns the requested features into a coherent interface, screen inventory, configuration model and implementation acceptance criteria. It is not a claim that any feature is currently implemented.

Use this document together with the existing project brief, brand design system, CMS/admin specification, forms/donations specification, architecture, security, quality standards and motion atlas if those files exist in the repository. Inspect their current versions and the actual repository before editing. The existing public site's latest approved visual direction takes precedence over older homepage concepts. The current design is an image-and-text cinematic experience; no new 3D models or WebGL editor are required by this specification.

**Critical:** preserve working routes, public-facing designs, current content, data, auth, payment safeguards, and APIs. Do not replace the admin or CMS architecture just to match a wireframe. Integrate the features into the existing stack. Reconcile conflicts in the decision register. If an existing project uses different file names, adapt to its conventions.

### Reading map

| Area | Sections |
|---|---|
| Design thesis, navigation, UI system | 1–5 |
| Visual page builder and editing UX | 6–9 |
| Media, animation, cinematic modules | 10–13 |
| Branding, responsive behavior, content | 14–17 |
| Forms and operational management | 18–25 |
| Analytics, publishing, security | 26–31 |
| Smart assistance, delivery, QA | 32–38 |

### Priorities

- **P0:** Make the existing cinematic website intuitive to edit. Complete actual live previews, media cropping, dynamic cards/reels, animation previews, responsive overrides, global theme controls, light/dark admin appearance and safe publishing.
- **P1:** Complete website and content management, essential forms and operational workflows, permissions, SEO and history.
- **P2:** Expand scheduling, integrations, finance, reporting and controlled operational capabilities when needed and approved.
- **P3:** Add optional intelligent assistance and advanced convenience tools.

Priorities are delivery phases, not permission to remove existing working features. Security, accessibility, correct data handling and honest content are mandatory in every phase. Do not expose inactive features as if they already work.

---

## 1. Product design thesis

Aashrayalaya Studio should feel like a purpose-built visual website editor combined with an approachable foundation management system. It should not resemble a database table editor, a developer settings console, or a generic CMS template.

The administrator may not know what CSS, GSAP, a viewport, an aspect ratio, a focal point or a scroll timeline means. The interface should make those concepts understandable through direct manipulation, plain-language labels, thumbnails, real previews and sensible defaults.

### Primary user goals

1. Change text, images and buttons without learning development terminology.
2. See the result exactly as visitors will see it, including mobile cropping and cinematic animations.
3. Add, remove and reorder cards and sections without breaking choreography.
4. Safely experiment, undo, reset, preview and publish.
5. Manage incoming applications, visits, enquiries, volunteers and approved donation records efficiently.
6. Keep the website accurate, accessible, secure and consistent with the foundation's identity.

### Product principles

| Principle | Implementation consequence |
|---|---|
| What you see is what visitors get | Use the actual public renderer and motion code for the draft preview. |
| Direct manipulation | Select visible elements, drag crop positions, reorder items, scrub motion and see immediate feedback. |
| Progressive disclosure | Show essential controls by default; reveal advanced settings only when needed. |
| Global defaults, local overrides | A change to the theme propagates unless a specific section or device explicitly overrides it. |
| Reversibility | Undo, redo, reset, duplicate, drafts, version history, trash and rollback. |
| Clear system status | Saving, saved, failed, unpublished, published and unavailable are unambiguous. |
| Guardrails rather than arbitrary freedom | Use validated, typed configuration and supported presets, not arbitrary code injection. |
| Calm administration | Responsive UI, restrained interface motion, readable controls and concise workflows. |
| Operational separation | Editing a visual page never enables payments, admissions or private-data access. |
| Trust and dignity | Never fabricate facility claims, resident testimonials, statistics or verified documents. |

### Success scenario

A first-time editor can upload five photographs, add two more cards to a scattered collage, adjust the card spread, preview the zoom and reel transition using the selected image, check mobile and desktop, review contrast and image quality warnings, and publish safely without writing any code or contacting a developer.

### Out of scope

- Full resident management, clinical records, medication administration or hospital ERP.
- Arbitrary HTML/CSS/JavaScript execution by editors.
- A full general-purpose website design tool with unrestricted freeform canvas positioning.
- Rebuilding the approved public homepage to fit the admin interface.
- Invented financial, legal or operational data.
- Real payment activation or processing real applicant data without appropriate authorization and readiness.

---

## 2. Users, roles and workspace model

| Role | Primary workspace | Typical tasks |
|---|---|---|
| Foundation owner | Overview, Studio, Administration | Manage identity, approve publishing, assign users, configure authorized integrations. |
| Content editor | Website Studio | Edit pages, stories, images, FAQs, menus and approved presets. |
| Design editor (optional scoped role) | Website Studio | Adjust appearance, responsive layouts and cinematic motion within guardrails. |
| Operations staff | Foundation Management | Review applications, respond to enquiries, schedule visits, coordinate volunteers. |
| Finance staff | Finance | Reconcile donations and manage authorized receipts/refunds. |
| Reviewer | Read-only previews/review queue | Review proposed content, request changes, approve where authorized. |

Roles are suggested presets. Existing roles can be retained and mapped to capabilities. Avoid giving everyone global administrator privileges. Permissions are checked server-side on each operation and record, including draft preview, export, media access and search.

### Two main workspaces

- **Website Studio:** a visual editor for presentation, content and publishing.
- **Foundation Management:** a practical operational workspace for records, tasks and communications.

Keep personal admin preferences, public theme settings, operational feature gates and infrastructure credentials as separate configuration domains. Changing the admin dark theme must not change the public site's appearance.

---

## 3. Information architecture and navigation

Use a persistent, collapsible sidebar on desktop, a drawer on compact screens and breadcrumbs for nested pages. Group routes by user intent, not database collection names.

| Group | Navigation item | Proposed route (adapt to existing conventions) | Priority |
|---|---|---|---|
| Overview | Dashboard | `/admin` | P0 |
| Overview | Notifications / tasks | `/admin/notifications` | P1 |
| Website Studio | Pages / visual page builder | `/admin/studio/pages` | P0 |
| Website Studio | Appearance & branding | `/admin/studio/appearance` | P0 |
| Website Studio | Animations & transitions | `/admin/studio/motion` | P0 |
| Website Studio | Media library | `/admin/studio/media` | P0 |
| Website Studio | Navigation & footer | `/admin/studio/navigation` | P1 |
| Website Studio | Content & stories | `/admin/studio/content` | P1 |
| Website Studio | Forms | `/admin/studio/forms` | P1 |
| Website Studio | SEO & sharing | `/admin/studio/seo` | P1 |
| Foundation Management | Admissions | `/admin/admissions` | P1 |
| Foundation Management | Visits & appointments | `/admin/visits` | P1/P2 |
| Foundation Management | Donations | `/admin/donations` | P2 |
| Foundation Management | Volunteers | `/admin/volunteers` | P1 |
| Foundation Management | Partnerships & CSR | `/admin/partnerships` | P1 |
| Foundation Management | Enquiries | `/admin/enquiries` | P1 |
| Foundation Management | Reports & analytics | `/admin/reports` | P2 |
| Administration | Users & permissions | `/admin/settings/users` | P1 |
| Administration | Version history / releases | `/admin/releases` | P0/P1 |
| Administration | Settings & integrations | `/admin/settings` | P1/P2 |
| Administration | Security, backups & audit | `/admin/settings/security` | P1/P2 |
| Administration | Help & tutorials | `/admin/help` | P1 |

### Global navigation behavior

- Search navigation, pages and settings; show only resources the user may access.
- Command palette (Ctrl/Cmd + K) with recent destinations and supported actions.
- Favorites, recently opened sections and meaningful notification counts.
- Current location always indicated; clear back navigation from nested editors.
- Group names remain visible when expanded; collapsed mode uses accessible labels/tooltips.
- Header: breadcrumb, search, view public site, notifications, appearance switch, user menu.
- User menu: profile, personal preferences, account security, sign out.
- On mobile, avoid a permanently occupying sidebar. Retain easy access to operational actions.
- Do not show technical or unavailable modules to unauthorized roles. Where a module is approved but not configured, explain its status to authorized users.

### Desktop shell wireframe

```text
+-----------------------------------------------------------------------------------+
| leaf Aashrayalaya Studio   / Website Studio / Pages     Search    Bell  Theme User |
+----------------------+------------------------------------------------------------+
| Overview             | Page title                            Contextual actions  |
|  Dashboard           | Brief explanation / status                                 |
|  Notifications       |                                                            |
| Website Studio       | Main working area                                         |
|  Pages               |                                                            |
|  Appearance          | Cards, table, form or dedicated visual editor               |
|  Motion              |                                                            |
|  Media               |                                                            |
| Foundation Management|                                                            |
|  Admissions          |                                                            |
|  Visits              |                                                            |
|  Enquiries           |                                                            |
| Administration       |                                                            |
|  Settings            |                                                            |
|  Help                |                                                            |
+----------------------+------------------------------------------------------------+
```

---

## 4. Admin visual design system

The public website may be cinematic, editorial and expressive; the admin interface must be calm, efficient, colorful in a controlled way and distinct from the public site. Use the foundation's approved logo/identity, not an unrelated redesign.

### 4.1 Proposed visual tokens

These are proposed admin UI starting values, not approved replacements for the public website's brand palette. Verify contrast with actual foreground/background combinations, including hover, disabled, selected and focus states.

| Semantic token | Light | Dark |
|---|---|---|
| App background | `#F4F6F5` | `#171D23` |
| Primary surface | `#FFFFFF` | `#222B32` |
| Subtle surface | `#EDF1EE` | `#2A353D` |
| Raised surface | `#FFFFFF` | `#2D3941` |
| Primary text | `#202D26` | `#EEF3EF` |
| Secondary text | `#53635A` | `#B8C5BF` |
| Border | `#DCE3DE` | `#40504A` |
| Primary action fill | `#24533C` | `#28583E` |
| Primary action text | `#FFFFFF` | `#FFFFFF` |
| Brand accent (decorative) | `#AB975C` | `#CFB87A` |
| Selection surface | `#E1EBE2` | `#2A4233` |
| Selection text | `#234B34` | `#D8F1DF` |
| Focus ring | `#2868B0` | `#92BDF8` |

Use distinct but restrained functional category accents: green for website/healthy status, blue for scheduling/information, amber for pending/warnings, purple for draft/design, and red for errors/destructive actions. Every status uses text and/or an icon, never color alone. Provide theme-appropriate foregrounds; use dark text on pastel surfaces in light mode. Never rely on gold for small text on ivory.

### 4.2 Typography and layout

- Admin font: existing approved sans-serif, preferably Source Sans 3 or an equivalent readable system fallback. Preserve the public renderer's actual fonts inside preview frames.
- Page heading: proposed 26–32 px, semibold. Section heading: 18–22 px. Body and form labels: 14–16 px; small helper text: 12–14 px with adequate contrast.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40 and 48 px.
- Sidebar width: roughly 240–264 px expanded and 64–76 px collapsed; adjust to content and available width.
- Standard content max width for detail forms; wider tables and editor canvases may use available space.
- Default card radius 10–14 px; fields/buttons 8–10 px; avoid rounding every element into pills.
- Subtle borders and low elevation for menus and raised panels; avoid heavy shadows or pure-black interfaces.
- Comfortable pointer targets; prefer at least 44 px for important touch actions. Dense desktop tables may be compact while retaining accessible controls.
- Use one consistent outline icon set with labels for ambiguous actions.

### 4.3 Component anatomy

| Component | Required behavior |
|---|---|
| Primary button | One clear primary action per task area; disabled/loading state with explanation. |
| Secondary button | Preview, cancel, back, duplicate and other non-primary actions. |
| Destructive action | Visually distinct; confirm high-impact changes; show recoverability. |
| Text field | Persistent label, optional help, inline error, valid value and focus state. |
| Numeric field | Units, bounds, increment, exact input; pair with slider for visual settings. |
| Select | Use actual readable labels, searchable when many options, thumbnails when visual. |
| Toggle | Explicit meaning and current state; not an ambiguous icon. |
| Tabs | Clearly indicate active tab and errors within hidden tabs; keyboard accessible. |
| Accordion | Default collapsed for advanced or infrequent controls. |
| Table | Sticky headers where useful, sorting, filters, pagination, bulk actions and empty state. |
| Drawer | Quick edits or record details without losing list context; focus management. |
| Dialog | Short high-impact actions; close/cancel, focus trap and focus restoration. |
| Toast / banner | Confirm noncritical actions; persistent errors appear near relevant controls. |
| Badge | Meaningful record status with text; avoid decorative badges everywhere. |
| Skeleton | Match final layout without excessive animation. |
| Tooltip | Supplemental help; essential instructions must also be visible. |

### 4.4 Admin appearance preferences

Provide Light / Dark / System selection with persistent per-user preference and no disruptive flash on load. Keep admin appearance independent of the public site theme. Preview uses the website's configured appearance unless the editor explicitly changes the website preview mode. Ensure dialogs, charts, tables, input controls, tooltips, selection overlays and disabled states work in both themes. Use reduced-motion preferences for admin UI interactions too.

### 4.5 Responsive admin layout

- Wide desktop: three-pane editor, optional resizable inspector, full table controls.
- Laptop/tablet: collapse main navigation, allow section list and inspector to switch or overlay without losing selection.
- Mobile: edit one task at a time; list and detail screens, bottom action bar or accessible drawer; provide full-screen device preview. Do not squeeze three panes into a phone screen.
- Complex animation editing may be best on desktop; offer useful mobile preview and basic controls, with explicit guidance for advanced tasks.

---

## 5. Dashboard and task center

The dashboard should answer: What needs my attention? What can I edit? Is the site healthy? Avoid fictional KPIs and unnecessary charts.

### Layout

```text
Dashboard                                     Date range / View site
Welcome / foundation status
[New admissions] [Upcoming visits] [Pending enquiries] [Unpublished edits]
[Website overview: homepage thumbnail, current release, Edit / Preview]
[Quick actions: Edit homepage | Upload media | Create story | Review applications]
[My tasks and pending approvals]         [Recent activity]
[Website health and publishing issues]   [Upcoming events / scheduled releases]
```

### Functional requirements

- Display real counts with clear definitions, date ranges where relevant and drill-down links.
- Website status, current published release, last update, pending drafts and approvals.
- Pending admissions, visits, volunteer applications and enquiries; donation summaries only where authorized and enabled.
- Upcoming visits, events, scheduled publications and follow-up tasks.
- Recent changes by authorized staff, with links to accessible resources.
- Alerts for missing images/alt text, invalid configuration, broken links, missing metadata, failed integrations and publishing errors.
- Quick actions for frequently performed operations.
- First-time setup checklist: branding, contact details, pages, content, preview, publishing and approved integrations.
- Optional personalized widget order/visibility; role-based defaults.
- Empty states explain what the count means and provide a valid next step. If data isn't measured, show unavailable, not zero or invented figures.
- Notification center: unread/all filters, mark read, deep links, preferences, access filtering and no private data in public-facing notifications.

---

## 6. Visual page builder (P0)

The page builder is the product's most important screen. Prioritize it over speculative operational modules.

### 6.1 Page list

Show searchable pages with real thumbnails, title, slug, page type, draft/published status, latest editor and update date. Actions: edit, preview, duplicate, archive, restore, view live, compare versions. Support role-aware bulk actions. Show page dependencies and warn before deleting a linked page. Internal homepage routes and mandatory policy pages may require protected behavior.

### 6.2 Desktop editor wireframe

```text
+------------------------------------------------------------------------------------------------+
| Back / Homepage    Draft / Saved   Undo Redo   History   Preview   Review & Publish             |
|                                Desktop | Tablet | Mobile   Width   Fit | Fullscreen            |
+----------------------+-----------------------------------------------+-------------------------+
| STRUCTURE            | ACTUAL PUBLIC WEBSITE PREVIEW                 | INSPECTOR               |
| [Search sections]    |                                               | Selected: Image reel    |
|                      | +-------------------------------------------+ | [Content] [Layout]      |
| :: Hero       [eye]  | | HERO                                      | | [Style] [Media]         |
| :: Story      [eye]  | | A place to belong.                        | | [Motion] [Advanced]    |
| :: Collage    [eye]  | +-------------------------------------------+ |                         |
| :: Reel       [eye]  | | Selected section outline and handles      | | Label + description     |
| :: Care       [eye]  | | Actual card imagery and motion            | | Controls + live sample |
| :: Closing    [eye]  | +-------------------------------------------+ | Inherited / overridden  |
| + Add section        |                                               | Reset section           |
|                      | [Edit mode | Interaction mode]                |                         |
+----------------------+-----------------------------------------------+-------------------------+
| Preview state: selected section / scene timeline   0% ======== 100%   Play Pause Reset         |
+------------------------------------------------------------------------------------------------+
```

### 6.3 Editor regions

- **Top toolbar:** page breadcrumb, publication status, draft save status, undo/redo, history, device presets, preview and permission-aware review/publish.
- **Structure pane:** visual section thumbnails, names, drag handles, visibility, duplicate, delete, dependencies, add section and optional outline search.
- **Canvas:** real draft page renderer, selection overlays, contextual handles, keyboard-accessible equivalents, click to edit visible components, scroll position restoration, fit-to-width and full-screen.
- **Inspector:** selected page/section/element, contextual fields, inheritance state, live control previews, reset options, simple/advanced mode.
- **Motion tray:** collapsible timeline controls for current section or connected transition; visible only when relevant.

Allow resizing panes within limits. Preserve editor UI preferences per user. Keep labels and actions reachable at narrow widths.

### 6.4 Section operations

| Operation | Behavior |
|---|---|
| Add | Open visual section library with thumbnails, supported layout variants and description; insert at chosen position. |
| Select | Scroll selected section into view, show outline and relevant inspector fields. |
| Click to edit | Select visible heading, image, card or button and show the corresponding control. |
| Reorder | Drag-and-drop plus accessible move up/down controls; maintain stable IDs and validate transitions. |
| Duplicate | Copy configuration to a new stable ID; reuse referenced media without duplicating originals. |
| Hide/show | Exclude hidden section from public output and reconcile connected transitions. |
| Delete | Show impacted links/transitions; confirm and retain draft recovery where supported. |
| Save preset | Save a validated reusable configuration without exposing unrelated private data. |
| Insert preset | Clone configuration with new instance IDs and validate against target page. |
| Reset | Reset individual setting, device override or entire section after clearly indicating impact. |
| Copy/paste style | Copy compatible design settings only; do not overwrite unrelated content unless explicitly requested. |

### 6.5 Section library

Use existing actual modules as the starting registry. Candidate section types: fullscreen image hero, editorial split, story/zoom chapter, scattered collage, image reel/filmstrip, care/facility cards, gallery, FAQ, statistics (verified data only), announcement, text block, call-to-action, event/story listing, contact and footer-related content. Each type needs a meaningful thumbnail, plain-language description, supported transitions and configuration schema.

A library is not permission to add generic cards everywhere. Maintain the public site's art direction and preserve cinematic composition contracts. New section types are coded and registered by developers, not created through executable code in the admin.

### 6.6 Editing modes

- **Simple:** text, image, buttons, card count, layout preset, animation preset, basic appearance.
- **Advanced:** fine spacing, typography, device overrides, image zoom/crop, transition parameters and supported layering.
- **Edit mode:** click selects elements; links and forms do not navigate or submit by accident.
- **Interaction/preview mode:** actual hover, focus, click, scroll, reel and motion behavior; public submissions and payments are disabled or explicitly sandboxed.
- **Fullscreen preview:** no editor chrome; return to the same draft and selected device.

### 6.7 Saving, undo and conflicts

- Local immediate feedback followed by debounced autosave of valid draft changes; show Saving / Saved / Unsaved / Save failed.
- Pending invalid edits stay visible with errors; do not silently write invalid configuration.
- Undo/redo groups meaningful operations (e.g. one drag or slider gesture), not every intermediate pixel.
- Warn before leaving if unsaved changes cannot be recovered.
- Use a revision or equivalent optimistic concurrency mechanism so two editors cannot silently overwrite each other. Offer reload, compare or reapply to current draft.
- Never publish because autosave succeeded. Explicit review/publish is required.

---

## 7. Live preview architecture and fidelity contract

### 7.1 One rendering path

Use the same public page components, section registry, design tokens, CSS, media crop logic and motion timeline definitions for both public and draft preview rendering. An isolated preview route/iframe is a practical option if compatible with the existing architecture; do not rebuild an approximate page inside the inspector.

```text
Typed draft configuration -> validation -> shared public renderer -> authenticated preview
Published release         -> validation -> shared public renderer -> visitor page
```

A miniature SVG or animation thumbnail can help explain a control, but it is supplemental. The authoritative preview uses the actual website rendering code.

### 7.2 Draft preview behavior

- Preview resolves the exact page revision and relevant global draft theme, media and connected sections.
- Device presets: suggested widths 375/390 mobile, 768 tablet, 1440 desktop, plus optional custom width. Use real layout viewport dimensions; visual zoom of the editor canvas must not change breakpoint selection.
- Show content in its actual state, including text overlays, image sizing, maximum zoom and motion.
- Changes to a field should update the visible preview without a full reload where feasible. Debounce heavy media operations and avoid scroll reset.
- Use stable IDs for element selection and message payloads. If cross-frame messaging is used, validate origin, message type, payload and authorized draft context. Do not pass secrets or private operational data to the preview.
- Support per-section focus and whole-page scroll. The isolated animation preview should use the same scene state calculation and test the connected chapter boundary.
- Show a clear stale/failed preview state rather than silently rendering old content.
- Preview should not submit real forms, generate real payment orders or send notifications.
- Protected shareable drafts, if implemented, are scoped, expiring and revocable; do not expose unpublished content through public indexing.

### 7.3 Preview acceptance

Given identical configuration, viewport and state, public and preview rendering must match in typography, layout, images, cropping, section order and motion. Compare at several scroll positions, not just the initial screen. Test that draft edits remain private until publication.

---

## 8. Common section configuration schema

Expose six inspector tabs: Content, Layout, Appearance, Media, Motion and Advanced. The actual controls depend on the selected section's capabilities. Do not show irrelevant options. Values below are design-level contracts, not instructions to replace existing database fields.

### 8.1 Content

| Field | Control / behavior |
|---|---|
| Admin label | Text; internal name for structure tree, distinct from visible heading. |
| Section label / eyebrow | Optional short text. |
| Main heading | Inline or rich text with constrained formatting. |
| Supporting heading | Optional text. |
| Description | Sanitized rich text with approved blocks and links. |
| Highlighted words | Select text and apply supported emphasis, not arbitrary styles. |
| Primary/secondary CTA | Label, destination, style, icon, visibility, accessible name. |
| Link target | Internal page/anchor picker or validated external URL, clear missing-target warning. |
| Icons | Searchable preview picker. |
| Repeated items | Reorderable list, add/remove, individual inspector and stable IDs. |
| Visibility | Show/hide; draft preview indicates hidden items. |
| Accessibility metadata | Alt text, labels and heading semantics appropriate to section. |
| Section anchor | Validated unique stable identifier, check existing incoming links before changing. |

### 8.2 Layout

- Preset: full-screen, contained, split-screen, editorial or other compatible module-specific composition.
- Height/minimum height: auto, viewport, bounded numeric sizing; preview consequences on small screens.
- Content width/max width, horizontal and vertical alignment, content order.
- Image-to-text ratio, columns, gaps, padding, margins and optional separators.
- Image/text placement, layering and overlap through supported compositions.
- Sticky versus ordinary flow when compatible with the selected scene.
- Desktop/tablet/mobile variants and overrides.
- Layout previews use meaningful thumbnails and display actual content in the canvas.

### 8.3 Appearance

- Background: semantic color, approved gradient, image or texture; avoid arbitrary CSS.
- Heading/body color, family, weight, size, line height, letter spacing and alignment.
- Buttons: variant, fill/outline/text, size, supported radius, icon and hover style.
- Borders, thickness, radius, subtle shadow/elevation, card style.
- Overlay: color, gradient direction and opacity with readability preview.
- Decorative motifs and texture visibility/intensity.
- Bounded image adjustments: brightness, contrast and saturation, non-destructive.
- Theme override: inherited global style or explicit section value.

### 8.4 Media

- Media picker/upload, source file details, responsive image variants.
- Crop/fit, focal point, device-specific source and crop, zoom start/end, optional poster for video.
- Alt text, caption, provenance, attribution and publication permission state.
- Image usage, quality warnings and preview of all actual placements.

### 8.5 Motion

- Enabled, compatible preset, trigger, intensity, speed, scroll length, direction and relevant preset-specific options.
- Play/pause/scrub/reset and connected section preview.
- Mobile behavior and accessible reduced-motion fallback.
- Do not expose raw ScrollTrigger syntax, JavaScript callbacks, selectors or arbitrary easing code.

### 8.6 Advanced

- Device-level overrides, supported layer order, visibility and accessible labels.
- Optional custom anchor and approved semantic settings.
- Performance and dependency diagnostics relevant to this section.
- Inheritance information, copy/paste compatible settings, reset to default.
- Collapse by default. Never allow custom scripts or unvalidated CSS from the admin.

---

## 9. Property controls and visual feedback

A visual setting should have three forms of feedback: a readable current value, a small explanation or local sample, and a real preview of its effect on the selected website element. Nonvisual settings need an appropriate form preview, validation result or outcome explanation rather than a meaningless picture.

### 9.1 Reusable inspector controls

| Control | UX contract |
|---|---|
| Color | Picker + editable HEX input + swatch + recent colors + global palette + opacity where supported; contrast warning and reset. |
| Font family | Dropdown with actual font samples, approved fonts, fallback information. |
| Font size / weight | Slider or dropdown + exact numeric value + actual text preview; units and bounds. |
| Alignment | Labeled visual alignment buttons with selected state. |
| Spacing | Linked/unlinked sides, diagram of padding/margin, exact values and visual canvas outline. |
| Layout | Thumbnail picker with short explanation and compatibility filtering. |
| Image position | Draggable focal point, X/Y values, fit/cover selection and actual crop preview. |
| Radius | Slider, exact value, visual shape preview. |
| Card count | Stepper/numeric field linked to item list; clear add/remove consequences. |
| Animation | Preview gallery; one selected preset, playable sample, actual scene scrub. |
| Ordering | Drag handles plus move up/down buttons; keyboard support. |
| Responsive | Device tabs, inheritance indicator and reset per device. |
| Boolean | Plain-language toggle; disabled state explains why. |
| Link | Searchable page/anchor selector and validated URL fallback. |
| Date/time | Local time/date picker; clear timezone for scheduling. |
| Range | Slider with numeric input and safe min/max/step, unit and default. |
| Complex settings | Accordion or contextual drawer; no wall of ungrouped inputs. |

### 9.2 Property field anatomy

```text
Image zoom                                       [Inherited] [Reset]
How close the photograph appears at the end of the scroll scene.
[-----------●------------] [ 1.25x ]
Minimum: 1x    Recommended: 1.25x    Maximum: validated per scene
[Start frame] [End frame] [Preview animation]
Warning: this image may look soft when expanded to fullscreen.
```

Use words such as “Image zoom”, “Scroll distance”, “Card spread” and “Starting position”, not implementation jargon such as `transform`, `scrub` and `end offset`. Show technical values only in advanced diagnostics.

### 9.3 Inheritance

Every overridable field indicates whether it comes from the global theme, section default or device override. Reset removes the override instead of copying a stale global value. Show the effective value. Preview the impact of global theme changes on affected pages before publication.

### 9.4 Validation

- Validate immediately where possible; server validation remains authoritative.
- Clamp or reject values according to explicit rules, not silent coercion.
- Explain actionable errors: “This image is too small for the fullscreen end frame. Choose a larger image or reduce zoom.”
- Allow safe reversible experiments; publication blocks critical errors and shows nonblocking warnings separately.

## 10. Media library and upload experience (P0)

### 10.1 Library layout

```text
Media library                                      Upload files   New collection
[Search] [Type] [Orientation] [Usage] [Provenance] [Sort] [Grid/List]
+------------------+------------------+------------------+------------------+
| Image thumbnail  | Image thumbnail  | Image thumbnail  | Image thumbnail  |
| 1600 x 1200      | 1080 x 1350      | 2560 x 1440      | 640 x 480        |
| Used on 2 pages  | Concept artwork  | Hero image       | Quality warning  |
+------------------+------------------+------------------+------------------+
Selected media drawer: Original | Placements | Crop | Details | Usage | History
```

- Grid and table views, searchable filenames/alt text/tags, collections/folders, filtering by type, orientation, dimensions, provenance, usage and date.
- Show actual thumbnails, dimensions, file size, upload status, usage count and relevant quality/provenance warnings.
- Multi-select, bulk tagging, moving, archiving and safe export where authorized.
- Drag-and-drop or file picker; multiple files, progress per upload, cancellation/retry and clear errors.
- Validate supported MIME type, signature, size and dimensions on the server. Reject executable or unsafe uploads. Apply appropriate private/public storage rules.
- Preserve the original file; generate bounded responsive variants with appropriate WebP/AVIF support and fallback formats. Avoid exposing private originals or original metadata unnecessarily.
- Deduplication by file hash or equivalent; offer existing media instead of silently creating duplicates.
- Metadata: admin title, alt text, decorative-image designation, caption, description, attribution, license/permission, provenance (verified photo, AI illustration, proposed facility concept, other approved source), tags, collection and publication status.
- Do not publish conceptual imagery as real residents or actual operational facilities. Sensitive resident imagery requires authorized consent/permission records and review.
- Media usage panel lists all authorized page, section, card, mobile override and fallback references. Replacing a shared asset shows all affected placements and whether to replace globally or only in the current slot.
- Trash with recovery; block permanent deletion while referenced unless references have been explicitly resolved. Use retention rules, not permanent accumulation of deleted assets.

### 10.2 Upload wizard for a specific image slot

1. Choose existing media or upload a new file.
2. Inspect the complete original and automatic quality check.
3. Choose the intended crop, focal point and responsive overrides.
4. Inspect actual placement previews, including overlay and zoom end state.
5. Enter alt text, caption/provenance and required permissions.
6. Apply to draft and return to the same editor section.

Do not silently overwrite original media. Crops, focal points and adjustments belong to the placement or an explicitly reusable rendition preset.

### 10.3 Image placement and crop editor

```text
Image: hero-portrait.webp                      Replace   Reset crop
[Original] [Desktop] [Tablet] [Mobile] [Card] [Fullscreen] [Zoom end]
+----------------------------------+------------------------------------+
| Full original                    | Actual selected placement          |
| +------------------------------+ | +------------------------------+   |
| |       Crop frame             | | | Text overlay / actual image   |   |
| |          + focal point       | | |                               |   |
| +------------------------------+ | +------------------------------+   |
| Drag focal point or crop frame   | [0% ---- scroll progress ---100%]  |
+----------------------------------+------------------------------------+
Fit [Cover v]     Zoom [1.00x]     X [50%]     Y [42%]    Reset
Resolution: 1600 x 2000   Status: suitable for current placement / warning
```

Required controls: original image, fit mode (cover/contain and supported variants), normalized focal X/Y, crop frame, zoom, optional device-specific image override, overlay color/opacity, brightness/contrast/saturation where supported, reset. Drag the same photograph in the frame; keyboard/numeric alternatives are required. The preview must show the actual image and effective crop, not a substitute image.

Preview tabs are contextual: desktop/tablet/mobile; card aspect ratio; maximum fullscreen expansion; start/middle/end zoom; transition into the next chapter; text overlay. Show image resolution requirements derived from actual maximum rendered size, device pixel ratio budget and maximum zoom. Warn when the image will become visibly soft or important content may be cropped. Automated subject/face detection is optional; never claim it is available without testing, and always allow manual focal point adjustment.

### 10.4 Media acceptance criteria

- A new photo updates its actual draft placement immediately after save and appears at the same crop in the public renderer after publishing.
- The original remains recoverable, and different placements can have different focal points without modifying other placements.
- Portrait and landscape sources are previewable across every supported device and final animation crop.
- Low-resolution media receives a clear warning before fullscreen use.
- Upload failures, missing files, unsupported files, referenced deletion and duplicate uploads have real handling.

---

## 11. Animation studio (P0)

The animation studio exposes a deliberately limited, understandable catalogue of supported motion presets. Administrators control their behavior, not source code. Implement presets already used by the current website first; introduce new ones only when their visuals, responsive behavior and fallbacks are implemented and verified.

### 11.1 Preset library

| Preset | Plain-language description | Compatible use |
|---|---|---|
| Cinematic zoom | Move gradually closer to the image as you scroll. | Hero, story, image-led chapters |
| Clip-path reveal | Reveal a photograph through a changing shape. | Image entry/exit |
| Scattered collage | Photos arrange themselves across the screen. | Dynamic image collections |
| Horizontal reel | Scroll through a sequence of images. | Image reel/filmstrip |
| Rift transition | Split the outgoing scene to reveal the next. | Compatible chapter boundaries |
| Botanical assembly | Small decorative leaf fragments form a branch. | Brand ornament, optional |
| Layered parallax | Image layers move at different rates for depth. | Image-based scenes |
| Shared-element zoom | Expand the chosen card into the following chapter. | Collage/reel to detail |
| Grid transformation | Photos rearrange into a structured composition. | Grid/collage |
| Masked text reveal | Reveal text in readable lines or words. | Headings and brief labels |
| Stacked panels | Bring the next panel forward as the visitor scrolls. | Narrative sections |
| None | Keep the content fully visible without motion. | All supported sections |

Only show preset options compatible with the current section and adjacent sections. Cards contain an actual short playable sample (or an accurate illustrative thumbnail plus a Play button), plain description, supported triggers and reduced-motion behavior. Do not autoplay dozens of animated previews simultaneously.

### 11.2 Common motion controls

| Setting | User-facing control |
|---|---|
| Enabled | On/off toggle |
| Preset | Visual selection gallery |
| Trigger | Scroll, entry, hover or click, where supported |
| Intensity | Subtle / balanced / immersive; optional advanced detail |
| Speed | Slow / normal / fast; show duration where relevant |
| Scroll distance | Slider and exact supported value; preview real scroll length |
| Direction | Visual directional buttons |
| Start/end zoom | Numeric values and start/end frame previews |
| Rotation | Bounded degrees and frame preview |
| Stagger | Delay/spacing between individual items |
| Easing | Named curves with a visual sample |
| Pin | Hold this scene while scrolling through it |
| Transition overlap | Supported overlap with next/previous chapter |
| Mobile | Full / simplified / static, subject to compatibility |
| Reduced motion | Accessible static or minimal equivalent; user OS preference always respected |
| Reverse scroll | Scrubbed scenes reverse predictably; do not force irreversible jumps |

Only relevant fields appear. Preserve approved global motion defaults and section-specific overrides. Advanced controls are limited to validated parameters. No raw JS, shaders, CSS, custom selectors or arbitrary timelines from the admin.

### 11.3 Timeline editor and real animation playback

```text
Animation: Scattered collage                   Preview: Desktop [v]
[Actual live section preview — image positions, captions and motion]
[Restart] [Play/Pause] [Back frame] [Forward frame] [Speed 0.5x/1x/2x]
0% |-----25%------50%------75%-----| 100%     [Current: 48%]
Start        Assemble       Focus item        Exit
[Preview selected section] [Preview transition to next chapter]
```

- Use the same scene state and GSAP animation definitions as the public site. Avoid a second approximate animation implementation.
- Preview mode can set normalized progress directly without requiring scrolling the entire page. Playback, pause, scrub, reverse, replay, slow motion, start/end frame and reset controls.
- Show current time/progress and meaningful phase names. Sample at 0%, 25%, 50%, 75%, 100%.
- Provide actual scroll interaction mode for pinned scenes and section transitions; a timeline alone is not enough to validate the scroll experience.
- Updating motion parameters or card data rebuilds/refreshes the relevant scene safely; preserve stable IDs and selected state where possible. Clean up animation contexts, observers and event listeners. No duplicated listeners or stale timelines after edits, device resize or navigation.
- Respect native scrolling, keyboard navigation and reduced-motion; do not trap the user in pinned content. On unsupported devices or disabled motion, render readable content and working actions.

---

## 12. Cinematic homepage module configuration (P0)

This section is specific to the latest image-and-text-based homepage direction. Retain the existing visual identity and animation design; expose its actual editable inputs instead of rebuilding the entire site. No 3D models are required.

### 12.1 Hero / opening scene

| Configuration | Expected behavior |
|---|---|
| Image source | Desktop/tablet/mobile sources and focal positions; show full image and actual viewport crop. |
| Composition | Existing supported fullscreen, split, centered or editorial variants. |
| Headline and supporting text | Content, position, alignment, size, color and bounded overlay styles. |
| CTA and links | Editable text, destination, variant and visibility. |
| Overlay | Color, opacity, direction and gradient presets with contrast check. |
| Initial image framing | Fit, crop, focal point and zoom. |
| Scroll zoom | Start/end scale and scroll distance; preview both frames and actual motion. |
| Text reveal | Approved line/word reveal or none; preserve readable semantics. |
| Navigation | Supported transparent/solid/adaptive behavior and logo variants. |
| Exit | Compatible mask, zoom, split or shared visual transition. |
| Scroll cue | Position, appearance, accessible label and visibility. |

### 12.2 Story / image zoom chapter

- Content, headline, body, image(s), focal points, overlay, chapter alignment, background, zoom in/out, start/end frames, pin duration/scroll length, text timing, transition to next module and mobile/static fallback.
- Preserve narrative continuity. Admin must see exactly which incoming/outgoing frame will be used when it adjusts zoom or crop.

### 12.3 Scattered cards / collage

```text
Scattered cards                          [Content] [Layout] [Motion]
Cards: 7      [+ Add card] [Reorder] [Preview all]
[1 image/title] [2 image/title] [3 image/title] ... [7 image/title]
Layout: [Scattered preset v]     Spread [65%]     Rotation [12 deg]
Size [Auto]    Aspect ratio [Portrait v]    Overlap [Low v]
[Actual collage at current card count]      [Timeline 0% -------100%]
Selected card #3: image, title, text, link/action, crop, custom supported placement
```

- Count derives from the actual list of enabled cards; the count stepper is a convenience for adding/removing items, not a second independent source of truth. Warn and identify which items will be removed. Hidden cards do not occupy layout or motion slots.
- Each card has stable ID, image, title, optional description/caption, alt text, destination/action, focal crop, visibility and optional supported layout overrides.
- Controls: aspect ratio, card sizing, spread, initial position preset, rotation range, spacing/overlap, stacking order, entrance order, stagger, timing, transition behavior, click/hover/focus behavior and responsive overrides.
- Layout calculations derive positions, timing and scroll length from active item count and viewport; no hardcoded `card1` through `card5`, fixed indexes or fixed animation segments. Use deterministic stable placement rather than random jumps on every rerender.
- Suggested test counts: 0, 1, 2, 3, 5, 7, 12, and configured maximum. For 0 show a useful admin empty state and omit or replace the public section appropriately. For 1 use focused composition; for 2 use a balanced pair; larger collections use adaptive composition and suitable scroll budget. Maximum count is a deliberate performance/layout limit, not an arbitrary frozen list length.
- All visible cards are independently actionable according to their configured behavior. Clicking a card may expand it, open its detail view, or navigate; focus and keyboard activation must provide equivalent behavior. Clearly distinguish selected/active from hover-only feedback.
- Reorder and update items without breaking their links or selected state. Changes to list order/size trigger valid animation recalculation.

### 12.4 Image reel / filmstrip

| Configuration | Expected behavior |
|---|---|
| Items | Add/remove/reorder, stable IDs, images, labels, captions, CTA/destination, enabled status. |
| Visible count | Derive from viewport plus configured device-specific count/density; show actual preview. |
| Card ratio/size | Supported ratios, spacing, overlap, alignment and crop. |
| Direction and speed | Left/right direction and scroll-linked movement; adjustable scene length. |
| Perspective | Supported flat, curved or angled image arrangements. |
| Hover/focus | Subtle preview/highlight and candidate selection. |
| Tap/click | Explicit selection or configured action; no hover dependency on touch. |
| Active-card handoff | Expand the currently active image into the next chapter. |
| Default selection | Explicit configured card or predictable first/center active enabled item. |
| Loop | Optional only when consistent with the actual narrative. |
| Mobile | Touch/swipe selection, simplified or static alternate behavior. |
| Labels | Visibility, position and readability across crops. |

#### Active-card handoff contract

The outgoing reel must not expand a hardcoded image. Derive a valid `activeCardId` from interaction and configuration. On desktop, use the most recent valid hover/focus candidate when no explicit selection has priority; a click/selection can establish a deliberate active choice. On touch, use tapped or currently centered active card. Keyboard focus and activation must be equivalent. Define and document precedence so it is predictable. Use configured default if there has been no interaction; handle disabled/deleted items with a deterministic valid fallback.

At the beginning of the handoff, freeze the chosen ID, image, focal crop and relevant geometry for that transition to avoid jumps when the pointer moves mid-animation. The receiving chapter renders the same selected image/content or configured shared-element mapping. Keep the state consistent when scrolling backward and reentering the reel; allow a new deliberate selection when back in the interactive selection phase. Handle resize, reordering and empty collections safely. The admin can select any test card and preview its transition into the actual next chapter.

### 12.5 Remaining homepage sections

Expose content, imagery, layout and applicable motion for existing care/facility, daily life, stories, support, closing, footer or other implemented modules. Respect verified versus proposed facilities, empty states, accessible static presentation and existing public CTA behavior. Do not force a section to use an incompatible animation merely because the preset exists.

---

## 13. Connected transition editor (P0)

Treat transitions as relationships between adjacent enabled chapters, not unrelated entry animations.

```text
[Outgoing: Image reel]  --->  [Shared-element zoom]  --->  [Incoming: Care chapter]
[Choose active card]          [Duration / overlap]       [Preview target crop]
[Start frame]                [Scrub combined scene]      [End frame]
Compatibility: Valid / Warning / Fallback required
```

- Display actual outgoing and incoming previews side by side, plus combined animated playback.
- Preset choices depend on both modules' capabilities. Example: shared image handoff requires an available source image and supported receiver; otherwise use a validated static/normal transition.
- Configure preset, direction, supported duration/scroll distance, overlap, source/target mapping, start/end framing and mobile fallback.
- Recompute adjacency when sections are added, hidden, reordered or removed. Show impact and affected transitions before saving or publishing.
- Preserve stable section IDs; use explicit transition edges or equivalent deterministic adjacency rules rather than fixed positional indexes.
- Block invalid combinations that would make content inaccessible, and offer a simple fallback with clear explanation.
- Preview forward and reverse, at several progress states, after resizing and with reduced motion enabled.

---

## 14. Global appearance and brand management (P0)

Global theme editing provides defaults for the public website. It is separate from the personal admin UI appearance.

| Group | Configuration |
|---|---|
| Identity | Approved logo, compact mark, light/dark variants, sizes, favicon and site name. |
| Palette | Brand primary/secondary/accent, neutral palette and semantic colors. Show swatches/HEX and contrast. |
| Typography | Heading/body/nav/button font family, responsive size scale, weight, line height, letter spacing. |
| Buttons | Primary/secondary/text styles, radius, borders, padding, icons and supported hover effect. |
| Layout | Default container width, section spacing, gaps and alignment. |
| Cards | Default aspect ratio, radius, borders, spacing and restrained elevation. |
| Icons | Approved icon family, stroke width and size. |
| Decorative design | Texture, contour/leaf motifs and controlled intensity. |
| Motion | Default approved presets, intensity, mobile handling and fallbacks. |
| Loading | Optional approved opening animation or loading mark; cannot obstruct access or performance. |
| Themes | Create, duplicate, name, preview, compare, restore and publish versioned presets. |

Provide theme swatches and miniature live component examples plus full-page draft preview. Example candidate theme names: Original, Earth & Sage, Heritage. Keep the approved original recoverable. Show every affected page/section and indicate overrides that will not inherit the change. Avoid uncontrolled arbitrary gradients and unavailable font choices; ensure fonts are properly licensed and loaded. Theme release and page publication must remain consistent.

---

## 15. Responsive design editor (P0)

- Desktop, tablet, mobile tabs plus custom viewport preview within safe limits.
- Each supported property exposes effective value and override status. Set override, copy from another device, reset to inheritance, or apply to all devices with impact confirmation.
- Device-specific image source/focal point, aspect ratio, typography, alignment, section height, padding/gaps, layout, visible card count, navigation, motion intensity, pinning and simplified/static fallbacks.
- Define actual breakpoints centrally. The admin device labels map to those breakpoints; do not invent a different rendering breakpoint system in the editor.
- Automatically adapt supported layouts and warn about text overflow, clipping, insufficient contrast, inaccessible touch targets, incompatible motion and very small images.
- Mobile design is intentionally composed, not just a compressed desktop preview. On small devices, avoid excessive pinned scrolling and provide access to all content without motion.
- No accidental horizontal overflow. Test at 320, 375/390, 768, 1024, 1440 and 1920 px, as applicable.

---

## 16. Header, navigation and footer management (P1)

- Visual menu tree: add, edit, remove, reorder, nested items within supported depth, internal page/anchor dropdown or validated external link, optional approved icon, accessibility label.
- Header variants: transparent, solid, sticky/adaptive (only implemented variants), logo size/variant, menu alignment, navigation reveal and mobile drawer preview.
- Configure primary/secondary CTA, but operational actions must respect availability gates. Hide or present honest unavailable state when admissions/donations are disabled.
- Announcement bar: message, link, style preset, enabled state, start and expiry, accessible dismiss behavior if supported.
- Footer: groups/columns, headings, links, contact information, approved social profiles, policy links, logo, legal copy and background style.
- Shared contact details reused across site and footer; validated phone/email/address/URL inputs and verified information only.
- Optional floating contact button with approved contact method and accessible placement; avoid blocking content or controls.
- Preview actual header/footer across devices and contrasting background scenes. Detect broken internal links and prevent unsafe URLs.

---

## 17. Content management (P1)

Provide content-focused workflows separate from visual design. Use role-aware list/detail views, search, filters, pagination, draft/publish, scheduled publication, version history, bulk actions and recoverable archive/delete where applicable.

| Collection | Main fields and actions |
|---|---|
| Pages | Title, slug, section structure, SEO, status, preview, duplicate, archive. |
| Care/facilities | Title, description, media, category, order, planned/operational status, verified availability and source/review. |
| Stories/articles | Title, excerpt, rich body, cover image, author, date, categories/tags, SEO, publish schedule. |
| Events | Name, description, time/timezone, verified location, media, registration link, availability/status. |
| Gallery | Albums, media, caption, ordering, provenance and permission status; no fake resident gallery. |
| FAQs | Question, answer, category, order, visibility; search and preview. |
| Announcements | Content, priority, start/end dates, CTA and visibility. |
| Team | Name, role, biography, authorized photo, visibility and order. |
| Testimonials | Verified content, consent/review status, authorized attribution and publication approval. |
| Foundation details | Verified name, mission, contact details, registration fields and relevant operational information. |
| Transparency documents | Approved public reports, registration documents, type/year, accessibility description and download link. |
| Reusable blocks | Shared text/notices/CTAs; usage and impact preview. |

Rich text must be sanitized and constrained to approved semantic formats. Do not allow unsafe HTML embeds or executable content. Do not show unverifiable capacity, registration, tax exemption or operational claims as fact. Sensitive operational documents are stored privately and never added to the public media library.

## 18. Form builder (P1)

Use a controlled form builder rather than permitting arbitrary fields to change sensitive workflows. A form schema is versioned independently from individual submissions. The form preview uses the actual public form renderer with synthetic values; never send real submissions or messages from preview mode.

```text
Admission enquiry form                          Draft | Preview | Review & publish
Fields                     Actual form preview                Selected field settings
:: Full name               [Full name________________]        Label / placeholder
:: Age                     [Age____]                          Type / required
:: Contact number          [Contact number__________]        Validation / help
:: Contact preference      [Choose method v]                  Conditional visibility
:: Additional info         [________________________]        Privacy classification
:: Privacy consent         [ ] I have read the notice        Reset / remove
+ Add field                [Submit test]                      Schema version
```

| Capability | Behavior |
|---|---|
| Supported fields | Short/long text, number, phone, email, date, dropdown, radio, checkbox and restricted uploads where necessary. |
| Ordering | Reorder by drag or keyboard controls; stable field identifiers. |
| Field properties | Label, placeholder, help, required state, default and supported validation. |
| Conditional fields | Validated rules based on other answers; detect cycles and invalid dependencies. |
| Multi-step forms | Group into understandable steps; back/next, progress and preserved entries. |
| Validation | Server and client consistency; format/length/range and workflow-specific constraints. |
| Privacy | Plain-language purpose, minimum necessary fields, approved notice and consent record where applicable. |
| Success | Configurable honest confirmation message, reference ID and next steps. |
| Notifications | Authorized recipient routing, preview/test, duplicate protection. |
| Availability | Approved operational gate, optional schedule and understandable closed state. |
| Preview | Desktop/mobile, validation errors, success and conditional states; test-only. |
| Abuse prevention | Rate limiting and appropriate spam controls. |
| Schema versions | Historical submissions retain original field labels, schema and values. |

Mandatory consent, privacy safeguards, financial verification and workflow-specific fields cannot be removed through routine content editing. Do not collect sensitive data merely because the builder supports an upload or long text field. Form publishing does not activate an operational feature. Detect broken dependencies before publication.

---

## 19. Operational workspace interaction patterns

Use consistent list/detail patterns across admissions, visits, volunteers, partnerships, enquiries and authorized donation records. Design for real staff workflows rather than exposing raw database collections.

```text
Admissions                                New / Export (authorized) / Filters
[Search] [Status] [Assignee] [Date range] [Saved view]
[ ] Reference     Applicant     Status      Assignee      Received       Next action
[ ] ...
Pagination / selected items / authorized bulk action

Record detail
Reference + status + assigned staff                 Allowed primary action
[Overview] [Documents] [Notes] [Activity / status history]
Required details (minimum necessary)                 Next task / due date
Status change with reason                            Communication history
```

- Search, role-filtered totals, meaningful statuses, sort, pagination and saved filters.
- Clear record reference, status, assignee, timestamps, next step and last activity.
- Overview and activity tabs; notes and documents are private unless explicitly approved for release.
- State changes validated by server workflow; request confirmation and reason when consequential.
- Bulk actions are restricted to authorized records and valid transitions. Preview affected count before execution.
- Avoid exposing private information in dashboard counts, global search snippets, notifications or browser URL parameters.
- CSV export only for authorized users and required fields; audit exports, mask where appropriate and prevent spreadsheet formula injection.
- Use synthetic data in development. Do not send real communications, process actual applicant records or activate financial workflows without authorization.

---

## 20. Admissions (P1)

| Screen / feature | Requirements |
|---|---|
| Applications inbox | New and existing applications; search, filters, sort, date, eligibility review and staff assignment. |
| Record | Stable reference number, necessary applicant/contact information, form version and submission timestamp. |
| Status workflow | New -> under review -> information required / waitlisted / approved / declined, with permitted transitions; archive or withdrawal where appropriate. Approval is an operational decision, not automatic admission. |
| Eligibility settings | Configurable approved criteria and publication wording; eligibility remains undecided until verified by the foundation. |
| Capacity | Configure approved operational capacity/availability when ready; avoid inventing capacity. |
| Waitlist | Review order/status, reminders and next actions; do not promise admission automatically. |
| Staff assignment | Role-aware responsibility assignment and reassignment history. |
| Private notes | Timestamped, author-attributed, access controlled. |
| Documents | Restricted private uploads/downloads; validated file types and retention. |
| Follow-up | Date, reminder and next action; do not imply messages were sent if not delivered. |
| Communication | Relevant correspondence and approved templates; delivery records where integrated. |
| Audit and export | Status history, reason, actor and authorized record export. |

No clinical or full resident management. Collect only information necessary for the approved admission process. Default to closed or an honest enquiry-only flow until operational details are ready. Distinguish “application received”, “approved” and “admitted” in data and user-facing wording. Provide access/correction/deletion workflows consistent with applicable policy and retention requirements.

---

## 21. Visits and appointments (P1/P2)

### Screens

- Calendar (day/week/month where useful), list, appointment detail, availability settings, blackout/holiday settings and communication templates.
- Calendar appointments should show time, status and authorized summary; do not reveal private details in shared calendar feeds.

### Configuration and workflow

| Setting | Functionality |
|---|---|
| Visiting days/hours | Configure weekly availability, timezone and slot duration. |
| Capacity | Maximum visitors per slot, minimum lead time and relevant limits. |
| Exceptions | Holidays, unavailable dates, custom hours and temporary closure. |
| Request flow | Request -> pending -> confirmed / rejected / rescheduled -> completed / cancelled / no-show. |
| Manual booking | Staff can create or edit authorized appointments. |
| Conflict checks | Recheck capacity and conflicts on server atomically when confirming or rescheduling. |
| Visitor instructions | Approved arrival notes, accessibility information and contact details. |
| Staff assignment | Assign responsible staff and show calendar availability. |
| Confirmation/reminders | Approved templates and delivery status; optional authorized integration. |
| Calendar export | Restricted calendar export/integration, minimal personal data. |

An unavailable operational site must not accept visits merely because a public button is visible. Distinguish requesting a visit from a confirmed appointment. Show actual local timezone in admin and confirmations.

---

## 22. Donation management (P2; gated)

Build on the existing financial architecture and approved payment provider. Do not bypass payment verification, test-mode restrictions or authorization boundaries. The finance workspace is separate from the visual page builder.

| Module | Requirements |
|---|---|
| Overview | Real verified totals, date/campaign filters, successful/pending/failed/refunded counts, reconciliation warnings. |
| Availability | Restricted operational gate; sandbox/test/live states clearly distinguished. |
| Giving configuration | Approved preset amounts, custom amount bounds, domestic eligibility and supported recurring options. |
| Campaigns | Title, purpose, approved target if applicable, dates, content, visibility and status. |
| Transactions | Provider reference, amount/currency, verification status, donor reference, campaign and timestamps. |
| Donors | Minimum necessary donor/contact details, consent and privacy choices. |
| Anonymous giving | Public identity hidden; authorized internal records retained only as necessary. |
| Recurring gifts | Provider subscription reference, status, schedules and cancellation/failed payment states where supported. |
| Receipts | Generate using verified legal identity and approved tax wording; immutable receipt references, delivery history and correction workflow. |
| Refunds | Authorized request/approval, reason, provider confirmation and audit history. |
| Reconciliation | Match provider-confirmed transactions, flag discrepancies, do not manually mark unverified payments successful. |
| Reports | Date, campaign, currency/payment status, authorized export; test data clearly excluded from real reports. |
| Payment settings | Restricted adapter configuration, masked secret references and integration health checks. |
| Acknowledgements | Editable approved thank-you templates and sandbox previews. |

Newly registered foundation: do not claim tax exemptions, registration details, operational fundraising status or foreign donation eligibility without verification. Foreign-source donations remain disabled until separately authorized and compliant. Real collection remains disabled until legal, technical and owner approval. Store no raw payment card details. Verify webhooks and payment status server-side; use idempotency and auditability. Visual publishing and rollback can never activate financial features or alter financial records.

---

## 23. Volunteers and partnerships (P1/P2)

| Area | Features |
|---|---|
| Volunteer applications | Reference, name/contact, skills, interests, availability, consent, status and assignment. |
| Review | New, under review, information needed, accepted, declined, withdrawn; record reasons and history. |
| Opportunities | Create approved roles, descriptions, prerequisites, availability, dates and capacity. |
| Scheduling | Assign accepted volunteers to approved activities, avoid conflicts and track participation if needed. |
| Attendance | Minimal authorized participation records; no unnecessary personal tracking. |
| Communication | Approved templates, follow-up dates, notes and delivery state. |
| Partnerships / CSR | Organization/contact, type of support, proposal/enquiry, review state, assignee and follow-ups. |
| Reporting | Role-aware totals, date ranges and authorized exports. |

No promise of volunteering, placement or partnership until authorized staff approve. Keep approved public opportunities distinct from internal applications and partnership notes.

---

## 24. Unified enquiry inbox (P1)

Provide a shared view of incoming enquiries without flattening distinct workflows or granting unauthorized record access.

```text
Enquiries                              Search          Filter          Assign
[All] [Unread] [Admissions] [Visits] [Volunteer] [Support] [General]
Subject / short authorized snippet       Category      Assignee      Status
--------------------------------------------------------------------------
Selected enquiry detail                Reply / Assign / Follow-up / Resolve
Message, reference, received date, relevant contact, internal notes, activity
```

- Filter by type, unread/read, status, priority, assigned staff, received date and follow-up date.
- New, assigned, in progress, replied, resolved and archived (adapt existing states).
- Internal notes, staff assignment, saved replies, next-action/reminder and linked applications/visit requests where applicable.
- Communication history and real delivery status. Do not conflate an internal note with an outgoing reply.
- If a record is linked to an admission/visit/finance workflow, deep-link to the original authorized record rather than copying sensitive data into another collection.
- Search and aggregate counts enforce access boundaries. No public URLs containing private information.

---

## 25. Notifications and communications (P1/P2)

| Category | Requirements |
|---|---|
| Admin alerts | New applications, new enquiries, pending reviews, upcoming visits, failures and publishing issues. |
| Recipient routing | Assign authorized staff/roles by event category; individual preferences for optional alerts. |
| Applicant messages | Submission confirmation, information request and approved status updates. |
| Visit messages | Confirmation, reminders, rescheduling and cancellations. |
| Giving messages | Verified acknowledgement and approved receipt delivery. |
| Templates | Subject/body/signature/logo, approved placeholders and plain-language preview. |
| Test mode | Send to explicitly chosen authorized test address/number or local sink; no real bulk send from preview. |
| Email/SMS/WhatsApp | Optional provider adapters; enable only when configured, authorized and appropriate consent exists. |
| Delivery history | Queued, sent, failed, retrying and delivered only where provider confirms; show failures with actionable next step. |
| Reliability | Idempotency, retry limits, duplicate prevention, rate limits and audit trail. |

Template placeholders must use a safe allowlist; no executable code or arbitrary access to private fields. Do not include confidential applicant details in email subject lines or shared notifications. Bulk communication requires appropriate permission and consent. Local development uses synthetic recipients or a test sink.

---

## 26. SEO and social sharing (P1)

Provide a per-page SEO panel and global defaults, with actual preview and validation rather than inaccessible technical terminology.

```text
Page SEO                     Inherited defaults [Override]
Page title      [Aashrayalaya Seva Foundation | A Place to Belong]
Description     [Editable summary with character guidance]
URL             [/care-and-facilities]  [Edit slug]
[Search result preview]        [Social share preview: actual image, title, description]
Canonical URL / Indexing / Structured data / Redirects (Advanced)
```

- Title, description, URL slug, canonical URL, robots/indexing controls and optional social-sharing title/description.
- Actual search-result approximation with character guidance (not guarantee of displayed snippets), Open Graph/social image preview and crop.
- Use global fallback metadata when no local override; show inheritance and effective values.
- Approved structured data derived from verified foundation details and page content. No invented ratings, certifications or addresses.
- Sitemap generation from published indexable routes; exclude draft previews and private/admin routes. Indexing flags are not security controls.
- Redirect management after slug changes; detect conflicts, loops and broken internal links.
- Detect missing titles/descriptions, missing alt text, invalid heading structure, duplicate slugs, broken destinations and missing sharing images.
- Publish metadata consistently with the release, not as an unrelated unsaved draft.

---

## 27. Reports and analytics (P2)

Use understandable reports, show the source and date range, and distinguish unavailable/unknown data from zero. Restrict operational and financial reports to authorized users. Analytics must not capture private form contents or sensitive identifiers.

| Report | Data / interactions |
|---|---|
| Visitors | Visits, trends, unique visitors only if measured and defined. |
| Popular pages | Page view ranking and date filters. |
| Devices | Mobile/tablet/desktop and viewport categories where measured. |
| Sources | Search, referral, direct and approved campaign sources. |
| Scroll engagement | Progress milestones by page/chapter; no invasive session replay by default. |
| Card engagement | Aggregate selected/expanded cards by stable public content ID. |
| Form engagement | Starts, completions, error counts and completion rate without form values. |
| Conversions | Admission enquiries, visit requests, volunteering and verified donation actions. |
| Operations | Applications/visits/enquiries by status, time and assignee where authorized. |
| Finance | Confirmed contribution and campaign reports with test-mode separation. |
| Performance | Measured loading and Core Web Vitals where available; label lab vs field data. |
| Errors | Aggregate broken routes, failed forms/integrations and missing assets. |

Support date range, comparison where meaningful, chart/table view and authorized CSV export. Show empty or not-configured states. Apply privacy-conscious event collection, applicable consent, retention and integration approval. Never present demo analytics as measured traffic.

---

## 28. Drafts, publishing, release history and recovery (P0/P1)

### 28.1 Publication flow

```text
Edit draft -> Autosave -> Review actual preview -> Validate -> Review diff
          -> Authorized publish (or schedule) -> Public release -> Verify
                                      ^                 |
                                      +---- rollback ---+
```

| State | UI and behavior |
|---|---|
| Editing | Changes affect draft only; visible save status. |
| Saved draft | Ready to preview; not publicly visible. |
| Validation failed | Inline errors plus summary with direct links to affected controls. |
| Ready for review | Preview on devices and review content/visual/transition changes. |
| Scheduled | Exact date/time/timezone, authorized actor and validated revision; allow cancel/reschedule. |
| Publishing | Prevent duplicate submissions, show progress and final actual result. |
| Published | Show release ID/version, actor, timestamp and link to live site. |
| Failed | Keep previous public release intact; preserve draft and show retry path. |
| Rolled back | Create auditable restoration of a previous validated release; do not erase subsequent history. |

### 28.2 Pre-publish validation checklist

- Required page content and valid semantic headings.
- Image availability, provenance/consent as applicable, alt text and resolution/crop warnings.
- Valid internal/external links, unique slugs and anchors.
- Contrast, known overflow, compatible responsive settings and accessibility requirements.
- Valid section schemas, nonempty required collections, dynamic card and reel bounds.
- Compatible transition edges, valid active-card fallback and static/reduced-motion behavior.
- Operational CTAs respect separate availability gates.
- No sensitive data in public output and no unverified legal/facility/financial claims.
- Critical errors block publication; clearly distinguish warnings and require appropriate review.

### 28.3 Version history

- Page-specific and global configuration histories, named release notes, author/time and structured field diff.
- Side-by-side public and draft preview, desktop/mobile and transition comparison where applicable.
- Restore field/section/version to draft, or authorized atomic rollback of complete content release.
- Preserve current data and references when schema versions change; validate migrations and older releases before restore.
- Publishing should apply a consistent set of related public page/theme/navigation/media references, not partial conflicting state. Use existing release infrastructure or the smallest compatible enhancement.
- Scheduled releases revalidate against current constraints when executed and report failures. No silent retry loop or accidental overwrite of another editor's changes.

**Isolation requirement:** rollback of website content never restores an old operational database, enables old payment flags, modifies payment records, changes admissions status or revives deleted private data. Separate content revision history from operational records and infrastructure backups.

---

## 29. Roles, permissions and account management (P1)

Proposed capability matrix (adapt existing authorization model, enforce on server):

| Capability | Owner | Editor | Operations | Finance | Reviewer |
|---|---|---|---|---|---|
| View permitted public drafts | Yes | Yes | Optional | Optional | Scoped |
| Edit website content | Yes | Yes | No | No | No |
| Edit design/motion | Yes | Optional | No | No | No |
| Publish | Yes | Explicit grant | No | No | Review only |
| Manage public media | Yes | Yes | Scoped | Scoped | Read only |
| Admissions/visits/volunteers | Authorized | No | Yes | No | No |
| View donation records | Authorized | No | No | Yes | No |
| Refund/financial approval | Explicit grant | No | No | Explicit grant | No |
| Users/permissions | Yes | No | No | No | No |
| Integration configuration | Authorized | No | No | Scoped | No |
| Backup/restore | Restricted | No | No | No | No |
| Audit/export | Scoped | Scoped | Scoped | Scoped | Scoped |

- Invite users, accept invitation, deactivate/revoke access, password recovery and multifactor authentication where supported.
- Personal profile, admin theme, session/device management and sign out.
- Capability/module-level permissions, record scope where necessary, safe role assignment and prevention of privilege escalation.
- Server checks for all queries/mutations, media download, draft preview, search, analytics, exports and background jobs; hiding a menu is not authorization.
- Sensitive actions require appropriate confirmation/re-authentication where supported; record audit actor and result.
- Protect the last authorized owner/admin against accidental lockout according to existing identity provider capabilities.

---

## 30. Settings, integrations, security and maintenance (P1/P2)

| Settings group | Contents |
|---|---|
| Foundation | Verified name, contact, address, timezone, approved legal identity and global references. |
| Website availability | Maintenance mode, approved announcements, operational feature gates independent of content. |
| Domain | Canonical primary domain and approved redirects, not autonomous DNS/deploy changes. |
| Integrations | Email, optional messaging, payment, storage and analytics; health/status, test actions and masked configuration. |
| Media/storage | Usage, limits, failed optimization jobs and public/private separation. |
| Database | Restricted health diagnostics and backup status; no public database credentials. |
| Backup/recovery | Scheduled backups where configured, retention, encrypted storage, restore procedure and verified recovery drills. |
| Import/export | Validated theme/page/preset portability, schema version checks and preview of impacted data. |
| Feature controls | Approved modules and operational gates; explicit activation and audit record. |
| Security | Authentication settings, sessions, login activity, restricted alerts and credential rotation workflow. |
| Audit log | Filter by actor, category, record, time and action; immutable or tamper-resistant according to architecture. |
| Data privacy | Retention, access/correction/deletion workflows, permissions, consent records and lawful deletion/hold policies. |
| Error monitoring | Failed operations and sanitized diagnostics; avoid revealing secrets or private fields. |
| Version/health | Application version, migrations, compatibility notices and maintenance guidance. |

Infrastructure changes and production deployment are not ordinary CMS settings. Keep secrets in approved server-side secret storage/environment; show masked status, never raw secret values. Separate dev/test/live credentials and environments. Protect against unsafe imports, arbitrary URLs/code, injection, cross-site request forgery, insecure direct object access and unauthorized file downloads. Keep legal and compliance decisions subject to qualified verification.

---

## 31. Accessibility, reliability and privacy by design

### Admin accessibility

- Target WCAG 2.2 AA; verify, do not claim compliance before testing.
- Keyboard-accessible navigation, menus, tabs, dialogs, table controls, drag alternatives, crop inputs, timeline controls and card actions.
- Visible focus, logical focus order, focus restore after dialogs and sufficient contrast in both themes.
- Proper labels, helper text, programmatically associated errors and accessible status announcements for saving/uploads/publishing.
- Status and validation messages not dependent on color. Avoid hover-only help or interactions.
- Reduced-motion support; optional play of editor animation preview must remain user-controlled.
- Touch-friendly controls, responsive layout and readable form typography.
- Live public preview must preserve accessibility of actual website; preview overlays must not become public DOM artifacts.

### Reliability

- Clear loading, empty, stale, unauthorized, validation, conflict and network failure states.
- Retry only safe operations; use idempotency for publishing, submission and financial actions.
- Preserve draft on failed save or publish. Avoid duplicate uploads and duplicate outgoing messages.
- Handle concurrent changes, deleted references, invalid old configuration and network recovery.
- Performance: lazy-load heavy editors and preview panels, virtualize very large collections if needed, debounce expensive inputs, avoid many simultaneous motion loops.

### Privacy

Collect minimum necessary information, classify public vs private media/records, restrict exports and logs, provide retention and correction/deletion processes according to approved policy. No sensitive data in screenshots, AI delegation, demo data, analytics events or public preview. Do not enable external AI processing of applicant or donor data without authorization and appropriate safeguards.

---

## 32. Quality-of-life features

Prioritize usability rather than increasing the number of controls. Introduce each feature when it supports a real editing workflow.

| Feature | Benefit / UX |
|---|---|
| Simple and advanced modes | Hide complexity without removing needed capability. |
| Smart defaults | New sections and cards use approved, attractive compositions. |
| Global inheritance | Edit shared defaults once; show overrides and reset. |
| Inline explanations | Explain outcome and units in plain English. |
| Before/after comparison | Understand changed content, style, crop and animation. |
| Contextual help | Relevant guide from current control, not a giant manual. |
| Search settings | Find a property by common name or synonym. |
| Command palette | Search actions and destinations; keyboard shortcut. |
| Recent/favorites | Resume important pages or commonly used settings. |
| Undo/redo | Reversible, grouped editing operations. |
| Reset | Reset a property/device/section without losing unrelated changes. |
| Copy/paste styles | Reuse compatible appearance settings. |
| Presets/templates | Save and apply validated configurations with thumbnails. |
| Autosave | Explicit state and retry/recovery. |
| Guided setup | Progress checklist and short contextual walkthroughs. |
| Empty state guidance | Explain what belongs in a module and provide next action. |
| Errors | Describe what failed and how to correct it. |
| Keyboard shortcuts | Discoverable, consistent, avoid browser/assistive conflicts. |
| Preferences | Theme, sidebar, layout density, last view and favorite settings. |
| Safe destructive actions | Show impact, confirm high-risk actions, offer recovery. |
| Responsive admin | Routine tasks on phone/tablet without desktop-only traps. |
| Bulk actions | Clear selection count, preview impact, role-aware processing. |

---

## 33. Intelligent configuration assistance (P0–P3)

Start with deterministic validation, not external AI. Suggestions never silently modify a draft, publish a change or delete content.

| Assistant / validator | Behavior | Priority |
|---|---|---|
| Image quality | Derive required resolution for actual crop/maximum zoom and show suitable replacement guidance. | P0 |
| Contrast | Check actual text/background combinations; flag uncertainty over complex images and support manual review. | P0 |
| Layout | Detect known overflow, clipping, missing dimensions and unsupported combinations at device widths. | P0/P1 |
| Motion compatibility | Detect missing receiver/source, invalid preset, broken adjacency or unsupported mobile animation. | P0 |
| Dynamic card layout | Recalculate visual placement and timeline from enabled item count. | P0 |
| Responsive defaults | Inherit and adapt approved layouts; explicitly flag local overrides. | P0 |
| Content completeness | Flag missing required content, links, images and unverified claims requiring review. | P1 |
| Unused media | Show candidate unused files with usage details; never delete automatically. | P1 |
| Accessibility | Flag missing alt/labels, known contrast and heading issues; not a substitute for manual testing. | P1 |
| Performance | Warn about oversized media, expensive configurations and excessive pinned sections. | P1 |
| Publishing readiness | Consolidate errors/warnings and deep-link to controls. | P0 |
| Configuration migration | Detect version mismatches; safely migrate, validate and preserve backup/recovery. | P1 |
| Optional AI suggestions | Candidate crop, alt text, copy, SEO or theme suggestions; editable, provenance-aware and reviewed before applying. | P3 |

If optional AI is implemented, restrict it to approved public/illustrative assets and non-sensitive content unless separate privacy review and authorization permit more. Show what will be processed, avoid unapproved external services, never claim AI suggestions are verified factual statements.

---

## 34. Configuration and implementation contract

This is a design-level reference, not a migration script. Map it to the existing CMS/database. Preserve current content IDs and public URLs. Use a typed registry and schema validation instead of a generic unrestricted settings dictionary.

### 34.1 Conceptual entities

| Entity | Responsibility |
|---|---|
| Page | Stable ID, route/slug, section IDs, metadata, draft/release references. |
| Section | Stable ID, type, schema version, admin label, enabled state, content, appearance/layout, responsive and motion settings. |
| Section item / card | Stable ID, enabled state, ordering, content, media placement and supported action. |
| Media asset | Original reference, variants, dimensions, metadata, provenance, usage and permission state. |
| Media placement | Asset ID, fit/crop, focal point, overlay/adjustments, device overrides; no destructive mutation of original. |
| Theme | Global approved semantic tokens, typography, component defaults and motion defaults. |
| Transition | Source/target section IDs, compatible preset, bounded parameters and fallback. |
| Draft revision | Versioned configuration and change metadata with concurrency guard. |
| Published release | Consistent validated public configuration snapshot/reference set. |
| Operational feature gate | Restricted enablement, environment, approval and audit; separate from releases. |
| User preference | Admin appearance, sidebar and personal layout preferences. |
| Form schema version | Validated supported fields and workflow constraints; immutable version for submissions. |
| Operational records | Admissions, visits, donations, volunteers and enquiries with separate workflows and permissions. |
| Audit event | Actor, authorized action, object reference, time, outcome and relevant safe change detail. |

### 34.2 Section registry contract (illustrative YAML)

```yaml
# Logical interface only: adapt to the actual stack and CMS schema.
sectionType: image-reel
schemaVersion: 1
label: Image reel
capabilities:
  content: [heading, cards, caption, action]
  layoutPresets: [flat-reel, curved-reel]
  motionPresets: [horizontal-reel, none]
  outgoingTransitions: [shared-element-zoom, normal]
  incomingTransitions: [normal, clip-reveal]
  supportsResponsiveOverrides: true
  supportsProgressPreview: true
  supportsStaticFallback: true
validation:
  stableItemIds: required
  enabledItems: bounded-by-tested-layout
  activeCard: must-reference-enabled-item-or-valid-fallback
renderer: existing-shared-public-component
preview: same-renderer-and-motion-definition
```

Each registered section declares default config, field metadata, supported controls, value bounds, compatible layouts/presets/transitions, migration rules, rendering implementation, preview behavior and accessibility fallback. The admin derives relevant fields from this capability metadata where practical. Avoid duplicating complex section-specific behavior across many screens.

### 34.3 Example effective configuration

```yaml
id: section-reel-01
type: image-reel
schemaVersion: 1
enabled: true
content:
  heading: Life in good company
  cards:
    - id: card-a
      enabled: true
      title: Everyday companionship
      mediaPlacementId: placement-a
      action: { type: expand }
    - id: card-b
      enabled: true
      title: Meaningful activities
      mediaPlacementId: placement-b
      action: { type: expand }
layout:
  preset: flat-reel
  visibleCount: 3
motion:
  preset: horizontal-reel
  intensity: balanced
  activeCardPolicy: most-recent-valid-interaction
  defaultCardId: card-a
responsive:
  mobile:
    layout: { visibleCount: 1 }
    motion: { preset: horizontal-reel, intensity: subtle }
```

Illustrative values are not fixed implementation constraints. Effective visible count cannot exceed enabled item count; the renderer adapts to the actual data. Validate references, supported enum values, numeric bounds, item count, stable IDs, layout capabilities and feature gates. Explicitly document inheritance order (e.g. global defaults -> section override -> device override) and resolve it consistently in both rendering paths.

### 34.4 State ownership and preview

- Canonical configuration stored in the existing CMS/data layer; local UI state for selection, gesture progress and temporary input only.
- Never create an admin-only data store that can diverge from the published configuration without explicit draft/release semantics.
- Derive layout and animation from stable configuration rather than persisted hardcoded visual positions unless a supported manual placement feature requires them.
- Apply validation server-side; client validation improves feedback but is not the authority.
- Use explicit schema versions and migration tests. Keep unknown legacy data safe; do not silently discard it.
- Record configuration changes in appropriate history; redact sensitive information in audit and diagnostic logs.

---

## 35. Implementation roadmap and priorities

Inspect the current admin, actual public homepage, motion modules, media storage and configuration model first. Produce a concise gap analysis. Do not implement duplicate features or replace working architecture. Keep the public website functional at each milestone.

| Stage | Deliverable | Acceptance gate |
|---|---|---|
| A0 — Inspection | Map existing routes, UI, CMS schema, public renderers, motion code, gaps and risks. | Actual findings and planned file boundaries; no invented capabilities. |
| A1 — Admin foundation (P0) | Light/dark/system UI tokens, responsive shell, sidebar, dashboard and reusable controls. | Both themes accessible; navigation and actual states work. |
| A2 — Visual editor (P0) | Page/section structure, real draft preview, contextual inspector, responsive controls, autosave and safe undo. | Edit a real heading/image and compare draft vs published state. |
| A3 — Media UX (P0) | Upload, selection, crop/focal editor, device/zoom previews, quality warnings and usage tracking. | Same image crop in draft and public; robust upload/error behavior. |
| A4 — Cinematic controls (P0) | Dynamic collage count, dynamic reel count, active-card handoff, animation timeline and transition editor. | 0/1/2/5/7/12 cards where supported, touch/keyboard/reverse/resize and actual preview validated. |
| A5 — Safe releases (P0) | Theme inheritance, validation, review/publish, rollback and revision protection. | Public stays unchanged on invalid/failed draft, rollback never alters operational data. |
| A6 — Content management (P1) | Navigation/footer, pages, articles, media metadata, forms, SEO, permissions and history. | Working routes and representative CRUD/preview tests. |
| A7 — Operations (P1) | Admissions, visits, volunteers, partnerships, enquiries, tasks and notifications. | Synthetic end-to-end scenarios, role boundaries and real status transitions. |
| A8 — Advanced operations (P2) | Approved financial sandbox, scheduling, integrations, analytics, reports, backup and maintenance. | Test/sandbox separation, reconciliation and permission checks; production gates remain off. |
| A9 — Assistance (P3) | Optional smart suggestions, reusable libraries and advanced convenience features. | Reviewable suggestions, no silent data changes, privacy and measurable usability benefit. |
| A10 — Final QA | Browser visual review, workflow usability testing, accessibility, security, performance and documentation. | Actual executed results, screenshots, outstanding gaps and clean local demonstration. |

Treat A0–A5 as the primary current improvement track. Do not defer all visual editing quality until operational breadth is complete. Existing operational functionality must continue to work. Build in small coherent slices, keep real previews functional and update the project checkpoint after meaningful stages.

### Codex / Antigravity workflow

- Codex owns architecture, shared design system, configuration schemas, actual preview/rendering contract, motion integration, security, publication and final review.
- Use `agy` only if available and authenticated; verify actual CLI help, version, supported modes and scoped permissions rather than assuming flags.
- Delegate bounded independent work such as reusable inspector controls, accessible crop UI, isolated table/detail screens, tests, documentation and independent critique.
- Supply only relevant document sections and allowed file paths. Require concise summaries and actual test output. Use isolated worktrees for concurrent tasks; no overlapping edits to shared contracts.
- Never provide production credentials, real applicant/donor data or unrestricted deployment authorization to secondary agents. Review diffs and test before integration. Continue with Codex if delegation fails or is unavailable.
- Use the smallest relevant installed design/GSAP/accessibility/browser skills. Do not load every skill or re-read the whole planning package for minor changes.

---

## 36. Verification matrix and acceptance tests

Passing compilation alone is not acceptance. Use actual rendered browser inspection, interaction recordings or screenshots, and relevant automated tests. Report only checks that were actually run.

| ID | Scenario | Expected result |
|---|---|---|
| ADM-01 | Switch light/dark/system and reload. | Personal preference persists, no public theme change, no unreadable controls. |
| ADM-02 | Open admin on desktop, tablet and mobile. | Navigation, forms and actions remain usable; editor adapts instead of overflowing. |
| ADM-03 | Edit a heading in draft. | Immediate actual preview update, save status, public page unchanged before publish. |
| ADM-04 | Change primary color/size/radius. | Swatch/local preview and actual selected element reflect changes; invalid values explained. |
| ADM-05 | Override mobile font size, reset override. | Desktop unchanged; mobile inherits effective global/section value after reset. |
| ADM-06 | Reorder/duplicate/hide a section. | Stable IDs, correct preview, transition validation, undo/redo and no broken public layout. |
| ADM-07 | Upload portrait and landscape media. | Correct thumbnails/dimensions, responsive variants, metadata and progress; original retained. |
| ADM-08 | Drag focal point and set exact numeric crop. | Same image moves in actual desktop/mobile/card/zoom previews; separate placement unaffected. |
| ADM-09 | Upload low-resolution photo into fullscreen zoom. | Clear quality warning with corrective options; no deceptive upscale claim. |
| ADM-10 | Replace used asset / attempt deletion. | Usage impact explained, appropriate replacement scope, referenced deletion protected. |
| ADM-11 | Change collage from 5 to 7 cards. | Layout and GSAP timeline adapt; every enabled card works independently. |
| ADM-12 | Test 0/1/2/3 and maximum supported cards. | Valid layout, empty/static fallback, no indexing or timing errors. |
| ADM-13 | Reorder/disable cards. | Stable identity, active state and destination remain correct; timeline refreshes safely. |
| ADM-14 | Hover card B, advance reel to next chapter. | Card B expands; no fixed default image used after valid selection. |
| ADM-15 | Tap/focus/select other reel card. | Equivalent deterministic handoff on touch and keyboard; no hover-only requirement. |
| ADM-16 | Never interact with reel, then scroll. | Deterministic valid default active card. |
| ADM-17 | Move pointer during committed handoff, then reverse scroll. | Chosen source stays stable through transition; reverse and new selection behave predictably. |
| ADM-18 | Scrub animation 0/25/50/75/100%, play/pause/reset. | Actual scene state matches public renderer at equivalent progress. |
| ADM-19 | Resize during pin/scroll, navigate and reopen editor. | No leaked listeners/timelines, layout jumps, broken scroll or hidden content. |
| ADM-20 | Reorder or remove transition receiver. | Dependency warning and valid fallback or blocked invalid publish. |
| ADM-21 | Enable reduced motion. | All content/actions available; no forced complex animation. |
| ADM-22 | Save invalid config / simulate save failure. | Actionable error, recoverable draft, no false saved indication. |
| ADM-23 | Two editors change same revision. | Conflict detected; no silent overwrite. |
| ADM-24 | Review and publish valid release. | Correct public content/theme/sections, actual success state and release history. |
| ADM-25 | Fail publication / roll back. | Previous good public release intact; operational records and feature gates unaffected. |
| ADM-26 | Open protected draft with unauthorized user. | Access denied, no unpublished content leaked or indexed. |
| ADM-27 | Test navigation/SEO/form schema change. | Actual previews, valid links and existing submissions preserved. |
| ADM-28 | Submit synthetic admission and update status. | Correct reference, staff assignment, activity/history, permission checks. |
| ADM-29 | Confirm conflicting visit slots. | Atomic capacity/conflict check prevents double booking. |
| ADM-30 | Test donor/payment adapter in sandbox. | Verified test events, duplicate protection, correct receipts/statuses, real payments disabled. |
| ADM-31 | Attempt unauthorized CRUD/search/export/media access. | Server rejects operations; no private data in previews or logs. |
| ADM-32 | Review forms, tables, dialogs with keyboard/screen reader. | Logical focus, labels, meaningful errors, accessible alternatives to drag/hover. |
| ADM-33 | Test empty, error, loading and disconnected states. | Honest UI, useful recovery, no fabricated data. |
| ADM-34 | Test large media list / repeated setting updates. | Responsive editor, bounded rendering/motion work and no obvious leaks. |
| ADM-35 | Compare public/draft screenshot with identical configuration. | Layout, media and scene framing match; preview chrome does not leak. |

### Visual QA

Capture representative screenshots of dashboard, page list, visual editor, actual media crop editor, motion scrubber at multiple stages, theme settings, responsive overrides, navigation editor, release review, operational list/detail and light/dark mode. Test real browser interactions at representative widths. Include a screen recording of editing card count, selecting a reel card, scrubbing transitions and checking mobile crops if the environment supports recording.

### First-time editor usability test

Ask a tester to perform the following without developer explanation: upload and select an image; adjust mobile crop; edit a headline; add two cards; change the reel transition; inspect animation at start/end; restore a previous value; preview and publish. Record errors, confusing wording, excessive steps, time to complete and suggested simplifications. The test passes only if important operations are discoverable and recoverable; technical feature presence is not enough.

---

## 37. Implementation rules and deliverables

### Non-negotiable rules

1. Every important visual setting has an accurate visual preview and clear explanation.
2. All editable content comes from validated configuration, not hardcoded presentation constants.
3. Card count and animation duration/placement adapt to configured items and viewport.
4. Reel expansion follows the visitor's actual active selection, with a predictable fallback.
5. The same website components and motion logic render draft and published views.
6. Use progressive disclosure, readable controls and contextual guidance.
7. Provide safe defaults, constraints, undo, history and recovery.
8. No decorative/fake controls, mock analytics or claimed integrations that do not function.
9. Content publishing cannot enable payments, permissions or operational availability.
10. No arbitrary code execution in editor configurations.
11. Preserve the latest approved image-and-text public design; do not add 3D models as part of this admin redesign.
12. Maintain accessibility, native scrolling, responsive behavior, data privacy and security.

### Expected delivery

- Existing repository gap analysis and prioritized implementation checklist.
- Working, responsive admin shell with light/dark/system appearance.
- Real visual page builder, contextual controls, section library and draft preview.
- Real media upload/crop and animation-state previews.
- Dynamic collage/reel configuration, selection-aware handoff and connected transition editor.
- Theme and responsive editing, validation, drafts, publish/recovery.
- Remaining content and operational modules in agreed priority order, retaining existing working features.
- Role-based server authorization, error states, audit and safe integrations.
- Actual test results and browser screenshots/recordings where supported.
- Local admin/public URLs and secure development account instructions if relevant.
- Updated project checkpoint, known limitations and remaining blockers; no unauthorized production deployment.

### Interface inspiration (principles, not cloning)

Webflow for visual page editing; Framer for responsive live previews; Figma for direct manipulation and property inspection; Canva for approachable visual choices; Shopify for operational administration; Notion for content organization; Lightroom for crop and image adjustment; animation tools for timeline scrubbing. Borrow interaction principles, not proprietary visual identity or feature parity. The UI must remain purpose-built and much simpler than a general-purpose creative tool.

---

## 38. Codex execution prompt

Paste this into Codex after placing this document in the existing repository's `docs/` directory:

> Read `docs/21-ADMIN-DESIGN-SPECIFICATION.md` as the target admin UI/UX and functional specification. Inspect the current admin, CMS/data layer, actual image-and-text cinematic homepage, page renderer, media pipeline and motion configuration. Do not rebuild working backend modules or change the approved public design unnecessarily. Identify existing versus missing features and implement A0–A5 first, prioritizing the visual editor, real previews, configurable card count, selection-aware reel handoff, actual media crop and zoom previews, motion timeline, responsive overrides, global theme controls and safe publishing. Use a colorful, accessible light/dark admin interface with plain-language settings, smart defaults, contextual previews, undo and advanced controls hidden by default. The actual public renderer and motion code must be shared with the preview. Preserve security, operational gates, existing records and current page behavior. Use Antigravity CLI only for bounded independent tasks if available; review its changes and do not expose secrets or private data. Continue through remaining priorities where feasible, without falsely marking incomplete modules as finished. Verify with a real browser, responsive screenshots, interactive tests and the acceptance matrix. Update the project checkpoint and provide actual local URLs, test results and outstanding limitations. Do not deploy or enable live payments without explicit authorization.

---

## Document decisions and limitations

- This specification consolidates the previously discussed feature catalogue into an implementable design. Proposed route names, design tokens, inspector anatomy, logical entities, priorities and example configuration are design recommendations, not confirmed properties of the current codebase.
- The latest project direction is image-and-text cinematic storytelling. Earlier 3D concepts are not requirements for this admin work.
- The current repository, published data, actual admin implementation, provider configurations and feature readiness have not been audited for this document. Codex must inspect them before making changes.
- Legal details, donation authorization, actual facilities, admission criteria, capacity, consent and operational policies must be verified by the foundation before publication or activation.
- All diagrams are functional wireframes, not pixel-perfect screenshots. Actual public previews must use real components and assets.
- No application code, database migration, live deployment or real external integration has been executed in preparing this Markdown document.
