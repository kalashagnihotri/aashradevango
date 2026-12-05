# Aashrayalaya Studio implementation

## Repository baseline

| Specification area | Existing implementation | Studio work |
|---|---|---|
| A1 · Admin shell | Payload navigation, roles, themed staff dashboard and browser appearance preference | Discoverable Studio editors, keyboard search and a system theme option |
| A2 · Visual editing | Page and Website collections, validated fields, private previews and optimistic revision checks | Contextual editors for the actual cinematic homepage and interior pages with draft controls |
| A3 · Media | Private file endpoint, verified uploads, single-file image metadata, focal point and device crop samples | Placement controls, usage references and explicit quality feedback |
| A4 · Cinematic motion | Eight approved chapters, responsive layout, dynamic gallery, native scroll and pointer-aware handoff | Editable content and motion settings, real timeline preview and deterministic handoff |
| A5 · Releases | Immutable publish and rollback transactions, authorization, checksums and audit history | Review draft changes and catch release blockers before confirming publication |
| A6–A9 · Extended operations | Existing intake queues and reports, staff roles, legal pages and gated giving simulator | Unified synthetic intake inbox with server-side filters and links to the existing authorized case actions |

Public and draft rendering stay on the same templates and motion code. Stored Website settings and Pages remain canonical. Studio interactions keep temporary editor state in the browser and save drafts through the existing Payload permissions and revision history.

The approved eight-chapter homepage has fixed chapter roles and adjacency. Its editor exposes fields supported by those roles. Interior pages use the existing section registry. The full Payload records and their version histories remain available from Studio and the navigation.

## Staff workflow

| Task | Entry point and behavior |
|---|---|
| Find work | Use the staff workspace or press `Ctrl+K` or `Cmd+K` to search permitted destinations. The light, dark and system setting belongs to the signed-in staff account. |
| Edit the homepage | Open `/admin/studio/cinematic`. Select a chapter from the outline or enable **Click to edit** in the actual preview. Draft changes save automatically. Undo and redo apply within the current session. |
| Edit photo cards | Choose the visible count, toggle or reorder individual cards and edit their title, pop-up description and image. Layout, collage placement, framing and reel motion use stable card identifiers. |
| Check a photo | Choose a local file to see its thumbnail before upload. Upload it directly into the homepage draft to see its actual placement. The Media Library has a draggable focal point, numeric controls, zoom and screen-specific crop samples, resolution feedback and usage references. Uploaded photographs require approval before publication. |
| Check motion | Use the timeline for a real chapter, progress checkpoint or reel handoff with a selected test card. Visitor selection takes precedence during ordinary scrolling. Preview with a phone, tablet, desktop or custom width. |
| Edit other pages | Open `/admin/studio/pages`. Edit the actual private page preview, add a supported section, reorder or hide it, and open the associated record or version history when needed. |
| Check website settings | Open `/admin/globals/website` for color swatches, contrast, navigation and footer previews. The Appearance tab can show unsaved theme settings in a real interior page at each supported width. |
| Review or restore | Use **Review saved draft** on `/admin`. A publisher reviews changes and blockers before confirming. Rollback checks referenced media and writes a new release from the selected revision. |
| Find an intake request | Open `/admin/operations/inbox` with a local operations account. Filter across the five queues by reference, state, assignee and received dates in India time. Open a reference for the existing case actions and activity history. |
| Check intake availability | Open `/admin/globals/workflow-policy` with the local administrator. Try a fictional form using the current settings, including unsaved unavailable visit dates. The preview uses the same choices, steps and validation without creating an intake record. |

## Storage and safeguards

The homepage editor reads and validates drafts through `GET /api/studio-homepage` and `POST /api/studio-homepage`. Saves require the current Website revision. Unsaved preview input is limited to validated content at `/cinematic/homepage?preview=1&studio=1` and uses the signed-in session. The PostgreSQL migration adds versioned JSON and card visibility fields. Existing cards inherit visibility when they have no explicit setting. The approved photographs and chapter defaults remain bundled with the site.

Publication validates the current website snapshot and referenced media in a PostgreSQL transaction. The confirmation carries the reviewed revision and checksum. A stale review or blocked draft returns to the existing live revision. Intake, finance and feature availability continue to use their own access and policy controls.

## Local verification

Build with `npm run build` and run `npm test` against a disposable loopback PostgreSQL instance. The Chromium workflows use a seeded synthetic demo. `npm run qa:studio` creates an example upload and release, then restores the preceding live content. `npm run qa:cinematic` exercises the gallery, device layouts, upload and settings previews. Set `CHROMIUM_PATH` if Chrome is installed outside its default path, `STUDIO_CAPTURE_DIR` for Studio captures, and `CINEMATIC_CAPTURE_DIR` for homepage and staff captures.

The PostgreSQL suite covers the additive migration, draft and release validation, stale comparisons, concurrent publication, rejected media, rollback, intake access, assignment and billing sandbox policies. The Chromium inbox checks verified pagination and filtering across the five queues, keyboard navigation, layouts at 320 and 390 pixels, and an axe scan scoped to the inbox.

The production build, type checks, lint, 19 database and application tests, seven cinematic tests and both Chromium suites passed. Test releases and uploads were exercised on isolated PostgreSQL.

| Acceptance area | Observed in Chromium | Captures |
|---|---|---|
| Staff appearance and navigation | Dark and light switch, reload persistence, keyboard search, keyboard focus and mobile layouts | [Dark staff workspace](screenshots/studio/staff-dark.jpg) |
| Homepage Studio | Unsaved headline preview, autosave, undo and redo, conflict handling, phone-only heading size and inheritance, selected file thumbnail, and uploaded image in the reel handoff | [Timeline](screenshots/studio/cinematic-timeline.jpg) · [Phone](screenshots/studio/cinematic-phone.jpg) |
| Homepage visitor | Five viewport sizes from 360 to 1,440 pixels, gallery sizes 0, 1, 5 and 8 at desktop and phone widths, card dialogs, two pointer selections, reverse scrolling, reduced motion and JavaScript-disabled fallback | [Crop and upload](screenshots/studio/media-crop.jpg) |
| Interior pages and appearance | Actual preview, saved heading, section insertion, visibility, undo, unsaved color preview and actual phone width | [Page editor](screenshots/studio/interior-editor.jpg) · [Appearance](screenshots/studio/appearance.jpg) |
| Publication | Pending media blocker, preflight, confirmation, public change after publish, restored public content after rollback | [Release review](screenshots/studio/release-review.jpg) |
| Intake | Admission form steps in preview without a submission, role-scoped inbox, date and case filters, assignment and history | [Form preview](screenshots/studio/intake-preview.jpg) · [Desktop inbox](screenshots/studio/inbox-desktop.jpg) · [Phone inbox](screenshots/studio/inbox-phone.jpg) |

## Remaining scope

- The homepage supports the approved chapter sequence and up to eight cards. Arbitrary chapter insertion and transition rewiring, a simultaneous two-frame handoff comparison, and custom per-device spacing and radius tokens remain open.
- Uploaded images use the existing normalized WebP pipeline. A retained master library, responsive rendition sets, bulk replacement and deduplication remain open.
- Intake and its previews use the existing synthetic form schemas. A schema designer, production intake, external integrations, expanded reports and payments remain separate work.
- A representative first-time staff usability session and a full screen-reader review remain to be completed.
