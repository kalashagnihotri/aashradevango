# Aashrayalaya Studio specification audit

**Reviewed 5 December 2026.** Scope is the supplied 38-section admin design plan, the Studio code deployed to Vercel at commit f854188, and existing functionality carried forward into that release. This is an audit of the implementation and recorded verification. It records no new feature work.

**Bottom line.** The deployed release is a visual website-editing and publishing milestone. The full admin specification remains incomplete. Even the P0 track is partial. The largest missing P0 pieces are the general connected transition editor, comprehensive responsive and brand controls, and a production-grade media library. The admissions, visits, enquiries, volunteers, partnerships, notifications and finance tools that exist are synthetic local demonstrations. They do not provide a live foundation operations system.

**Status key.** **Done** means the named capability exists. **Partial** means a substantive subset exists and the rest is listed. **Missing** means the requested capability is absent in the reviewed code. **Demo only** means the capability requires the loopback development configuration. **Unverified** identifies an acceptance result or external readiness claim without sufficient recorded evidence. Existing features are credited separately where relevant.

## Delivery stages from the plan

| Stage | Status | What is still open |
|---|---|---|
| A0 · Inspection | Done for this release | The baseline and gaps were documented. This audit extends the comparison across the full plan. |
| A1 · Admin foundation | Partial | Full task center, notifications, favorites, deeper cross-module search, personal workspace preferences and complete component/theme QA. |
| A2 · Visual editor | Partial | Homepage chapter management, reusable sections/styles, full page lifecycle, comprehensive controls, resizable panes and broader verification. |
| A3 · Media UX | Partial | Original-file retention, responsive renditions, deduplication, multi-file workflow, replacement impact and richer library/placement tools. |
| A4 · Cinematic controls | Partial | General adjacent transition editor, wider motion parameters and interactive preset catalogue. The reel handoff works for the approved sequence and the tested limit is eight cards. |
| A5 · Safe releases | Partial | Core publish/rollback done. Scheduling, richer history and comparisons, site-wide theme inheritance and complete readiness checks are open. |
| A6 · Content management | Partial | Dedicated editorial collections, form builder, fuller SEO and more complete navigation, branding and page management. |
| A7 · Operations | Demo only / partial | Existing synthetic case workflows plus the unified inbox and form preview. Production intake, workflow breadth, tasks and communications are open. |
| A8 · Advanced operations | Demo only / partial | Existing giving sandbox and basic reports. Slot capacity, live integrations, reporting, analytics, backups and recovery tooling are open. |
| A9 · Assistance | Mostly missing | Some deterministic guidance exists. The reusable library, advanced helpers and optional AI are open. |
| A10 · Final QA | Partial | Builds, automated tests, Chromium scenarios and screenshots exist. First-time staff test, full accessibility review, sustained-load checks and the unfinished acceptance scenarios are open. |

## Sections 0–9 · Foundation, editors and controls

### 0 · Instructions and priorities

- **Done:** Inspected the independent project and extended the existing Payload, PostgreSQL and renderer architecture. Kept the approved homepage, bundled photography, current routes and release model. Documented the baseline.
- **Partial:** Prioritized A0–A5 and added bounded P1 work. Completing that first track still requires the missing P0 items below. P1/P2/P3 scope was never completed end to end.

### 1 · Product goals and design principles

- **Done:** Live-renderer editing, selectable elements, editable content, undo/redo, typed controls, draft saving, explicit publishing, native scrolling and separation between visual publishing and operational activation.
- **Partial:** Convenient editing and responsiveness apply to supported fields. The whole proposed global → section → device hierarchy, history and recovery options, and complete operational experience are unfinished.
- **Missing or unverified:** Trash/recovery across the workspace, and the proposed first-time administrator scenario demonstrated by a real staff tester. The eight homepage chapters cannot be inserted, removed or reordered in the editor.
- **Out of scope:** Clinical/resident ERP, unrestricted code or canvas editing, 3D/WebGL on the approved homepage, fabricated facility data, and unauthorized real intake or payments.

### 2 · Users, roles and workspaces

- **Done:** Existing administrator, publisher, editor, operations, finance and observer roles. Role-based CMS, release and media checks. Website Studio and operations/finance groupings. Admin appearance is separate from the public theme and operational flags.
- **Partial:** Role-filtered access exists. Operations and finance workflows are local-only. The observer can access permitted release/audit surfaces. The Studio's private draft mode requires admin, publisher or editor permission.
- **Missing:** Optional dedicated design editor, dedicated scoped reviewer workflow with comments/change requests, and the broader module/record capability assignments in the proposed matrix.

### 3 · Navigation, routes and search

| Plan destination | What ships or remains open |
|---|---|
| Dashboard | Live at /admin. |
| Notifications and tasks | Dedicated destination, inbox and task center missing. Existing simulated outbox is local-only. |
| Visual page builder | Live at /admin/studio/pages. |
| Appearance and branding | Partial, inside /admin/globals/website. Dedicated Studio area and full settings are missing. |
| Animations and transitions | Partial, inside /admin/studio/cinematic. General motion library and connected transition area missing. |
| Media library | Live through /admin/collections/media and editor pickers. Advanced library still partial. |
| Navigation and footer | Partial, inside Website settings. No dedicated area or full menu tree. |
| Content and stories | Dedicated editorial workspace missing. Existing page and section editing covers some content. |
| Forms | Local availability settings and form preview. Dedicated builder missing. |
| SEO and sharing | Page address/search settings and preview. Dedicated SEO center missing. |
| Admissions, visits, volunteers, partnerships and enquiries | Existing local-only queue collections and consolidated /admin/operations/inbox. No live case-management modules. |
| Donations | Existing local sandbox /finance-office. No live donations workspace. |
| Reports and analytics | Existing local totals and sandbox finance export. Standalone reports/analytics destination missing. |
| Users and permissions | Existing /admin/collections/users with constrained role selection. No fine-grained permission console. |
| Release history | Existing release collection and the dashboard's release-review controls. No full release center with advanced comparison/scheduling. |
| Settings and integrations | Existing website and separate sandbox policy settings. No centralized integration settings. |
| Security, backups and audit | Audit collection exists. Security, backup and recovery dashboard missing. |
| Help and tutorials | Missing. |

- **Done:** Payload navigation and compact layout, contextual back links, approved branding, role-filtered command palette with Ctrl/Cmd+K, supported actions and recent destinations.
- **Partial:** Search knows accessible destinations and keywords. The page list has its own search. Unified search across individual records/pages and settings properties is missing. Recent destinations are implemented, separate favorites and notifications/bell counts are not.
- **Missing or unverified:** Complete custom sidebar/header/menu wireframe, persistent preference for every sidebar/layout choice, and tooltip/current-location verification on every route.

### 4 · Admin visual system and responsive shell

- **Done:** Approved identity, light/dark/system choices, saved staff preference, semantic colors, visible focus and labeled statuses. Editors adapt between wide layouts and compact panels, with full-screen/fit preview tools where implemented.
- **Partial:** Foundation-specific tokens and existing Payload components were used. The plan's proposed hex values, spacing and dimensions were examples. The app has buttons, fields, accordions, tabs, dialogs, tables and empty states, with uneven coverage by screen.
- **Missing or unverified:** Resizable editor panes, personal layout density, complete touch bottom-action patterns, standardized drawers and skeletons, universal searchable long selects, error markers for hidden tabs, complete table bulk actions, and a full light/dark/hover/disabled/focus contrast matrix. Flash-free first paint and reduced motion for every admin interaction were not verified across the whole interface.

### 5 · Dashboard and task center

- **Done:** Website shortcuts, public link, draft preview, current release/date, role-aware publication review and history. Local operations dashboard queries meaningful queue counts with drill-downs and an unavailable state when a count cannot load.
- **Partial:** Release history and publication errors are visible in their flows. The dashboard does not consolidate all pending work. Queue counts are not live production intake metrics.
- **Missing:** Date-range dashboard, homepage thumbnail overview as specified, system-health panel, central broken link/alt/metadata/integration alerts, cross-module recent staff activity, my tasks and approvals, upcoming events or scheduled releases, first-time setup checklist, configurable widgets, and unread/read notification center with preferences.

### 6 · Visual page builder

- **Done:** Searchable page list by title/address, thumbnail or fallback, update date, publication state and preview/live links. Three-pane editor with contextual controls, search in the interior outline, real canvas, edit/interaction modes, selection, add/duplicate/hide/remove/reorder supported interior sections, named section catalogue, basic appearance/media/motion and device tools. The two editors support draft state, undo/redo, errors and conflicts. Interior Pages has comparison/reapply for conflicting edits.
- **Partial:** The visual section catalogue has names and descriptions/icons. Page creation, addresses and native history are handled in Payload where available. Delete confirmation and undo exist for interior sections, but there is no dependency/impact analysis. Homepage conflicts can reload/reapply the newer draft choice, but lack an equivalent field-level compare workflow. Pane and preview preferences are limited. Interior placement can select prior media and uses the native Media Library for uploads.
- **Missing:** Latest editor and type in the page catalogue, visual page duplication/archive/restore and bulk lifecycle tools, dedicated linked-page deletion warnings, full thumbnail/variant/transition cards for the section library, saved presets and insertion, compatible style copy/paste, comprehensive resets and inheritance controls, resizable panes, and a timeline for arbitrary interior sections.
- **Homepage-specific limit:** Can edit the approved chapter slots and manage their cards. Cannot add, reassign, duplicate, remove or reorder the eight narrative chapters themselves. Zero visible cards can omit the collage/reel.

### 7 · Preview fidelity

- **Done:** Authorized previews use the public renderers and actual motion. Supported edits can render in an iframe before publishing. Real phone/tablet/desktop widths, a custom homepage width, error/loading states, section selection, responsive cues, reduced motion and the actual reel boundary are provided. Drafts remain private. Preview does not create real operations or payments.
- **Partial:** Interior updates use messages. The homepage performs a debounced iframe document refresh when needed and preserves the relevant position in supported cases. The Media Library and navigation/settings samples illustrate specific cases. The actual web preview remains the reference where a preview sample differs in scope.
- **Missing or unverified:** Complete scroll/selection restoration across every route and device, expired shareable review links, simultaneous public/draft preview, arbitrary chapter-boundary preview, a recorded equivalent-configuration screenshot comparison at several scroll positions, and full parity checks for every theme/crop/override combination.

### 8 · Common section inspector and schema

| Tab | Implemented | Missing or limited |
|---|---|---|
| Content | Plain headings, introductions/copy, some eyebrow fields, page header CTAs, section links, entries, visibility and media alt text. | Separate internal labels plus secondary headings for every type, semantic rich text and inline emphasis, configurable CTA variants/icons/accessible names, general icon picker, custom anchors and dependency checking. |
| Layout | Supported variants, alignment/density, phone spacing on interior sections, selected collage offsets and layout controls. | General section height and width, ratios/column system, independent side values, margins/padding/gaps, layering controls, sticky behavior picker, thumbnails and all device variants. |
| Appearance | Small set of semantic section backgrounds, selected site typography/colors and homepage heading scale. | Per-section type/line/letter controls, button/card styles, borders/radius/shadows, gradients or overlay colors/opacity, motifs/textures and non-destructive brightness/contrast/saturation. |
| Media | Existing assets, homepage uploads, focal settings, device crop overrides in supported placements, metadata, usage and quality checks. | Per-device source assets, independent placement fit/zoom everywhere, retained variants, generic poster controls and full contextual media metadata editing. |
| Motion | Compatible interior subset, some durations, actual homepage timeline, chapter/scroll controls, selected reel/phone settings and reduced-motion fallback. | Complete common trigger/speed/easing/stagger/pin/overlap controls and timeline across registered section types. |
| Advanced | Page address/search description, section type/ID, visibility information and some responsive resets through other tabs. | Dependency/performance diagnostics, custom anchors/semantics, complete inheritance and style copy/paste. |

### 9 · Components, feedback and inheritance

- **Done or partial:** Hex input and swatches, contrast feedback, approved font choices, bounded number/range controls where appropriate, labeled alignment/visibility, keyboard ordering for sections/cards, link validation and page choices, foldouts, focal point shortcuts, preview count, actual timeline, device controls and safe date inputs in the local visit workflow.
- **Missing:** Recent colors, full reusable palette/opacity workflow, rich font samples everywhere, visual control for box-model spacing and radius, compatibility-rich layout/animation thumbnail galleries, generalized time scheduling, and the plan's standardized recommended values and context help for each property.
- **Partial:** Effective values and removing overrides work for selected homepage crop/type and interior density/appearance controls. There is no universal inheritance indicator, device copy/apply-to-all with impact confirmation, or list of every section affected by a theme change. Server validation exists, but not all errors have a field-specific actionable link.

## Sections 10–15 · Media, motion, theme and responsive design

### 10 · Media library, upload and crop

- **Done:** Asset picker, upload preview before save, file name/alt search in the media collection, review status, size/dimensions shown for supported photos, server-side file restrictions and image decoding, normalized WebP, approved/private media access rules, approved uploads and rights review, and rejection of destructive editing to stored file pixels. The usage panel shows authorized draft placements and published references for eligible staff.
- **Done or partial:** Page/card/chapter photo replacement, crop and focal X/Y including drag and keyboard controls in Media Library, crop examples for phone/tablet/desktop, collage, reel and fullscreen, progress through zoom, tight-crop/softness warnings, draft placement update and selected responsive crop overrides. Older and new media can use the same public rendering path. These controls cover the approved homepage placements and a narrower scope elsewhere.
- **Missing:** Retained original masters after processing, generated responsive variants with format fallbacks, hash deduplication, linked source-versus-rendition history, folders/collections/tags, orientation/dimensions/usage filters, advanced library grid/list workflows, multi-file queue with per-file cancellation/retry, bulk tagging/archive/export, asset trash/restore/retention, global replacement preview/workflow, and universal source-to-placement wizard.
- **Missing or limited:** Device-specific alternate image files, arbitrary per-placement fit/zoom/adjustments and overlay tools, asset-level decorative flag and full attribution/consent records, and full preview across every possible placement and origin. Saving a new file and blocking overwrites does not preserve the original camera file. Existing access denies media deletion generally rather than offering a reference-aware trash workflow. Face detection was optional and is absent.

### 11 · Animation Studio

- **Done:** Real homepage timeline using the public scene engine. Native-scroll and timeline modes, labeled phases, 0/25/50/75/100 checkpoints, playback, pause, reverse, stepping, speed, reset and a reel handoff test-card selector. Homepage retains its supported zoom, collage, reel and shared-element movement. Interior sections have a compatible small preset list and select duration controls. Static/reduced-motion fallback exists.
- **Partial:** Some listed effects appear as approved scene behavior or a compatible interior preset. Their existence does not make them a reusable preset system. The reel includes direction, scroll length and zoom/cut choices. Chapter length, collage spread/rotation and selected mobile settings are supported.
- **Missing:** Full playable preset catalogue and compatibility cards for cinematic zoom, clip reveal, collage, reel, rift, botanical assembly, layered parallax, shared zoom, grid transform, masked text, stacked panels and static mode as freely assignable Studio presets. Generalized trigger/intensity/speed/start-end zoom/stagger/easing/pin/overlap controls, wider mobile variants, arbitrary interior timelines and complete resize/listener soak verification are still open.

### 12 · Cinematic homepage modules

- **Hero and story — partial.** Chapter copy/labels, supported photo source, focal point, phone/tablet crops and heading scale, chapter scroll length and selected CTA labels/destinations/visibility are editable. Missing separate device files, composition variants, text position/alignment/color, CTA style/icons, overlay controls, start/end zoom and full fit options, reveal styles, navbar variants, exit presets and scroll cue controls.
- **Collage — partial.** Stable cards with editable title, description, photo, visibility and ordering. Actual layout adapts to enabled cards and viewport, with shared visible count and bounds, spread, rotation and limited card placement overrides. Independently clickable photo dialogs work. Missing per-card action/destination, an item-list-derived add/remove count stepper as specified, editable ratio/sizing and overlap presets, stacking/entrance order, stagger/timing and full hover/click/focus configuration.
- **Reel — partial.** Uses the same list as the collage, with device card-count controls, direction, scroll length, visible/photo focus/touch behavior, configurable default, and actual test-card handoff. Face/card selection is passed into the receiving chapter and the chosen source is held across the transition. Missing independent reel collection, card ratio/spacing controls and perspective choices, loop configuration, label visibility/position, alternate CTA actions, full mobile/swipe controls, and a documented compatibility proof for every edge case.
- **Capacity and fallbacks — done within the implementation bounds.** 0–8 supported. Zero hides gallery chapters and reduced motion/no JavaScript have readable alternatives. Recorded main browser count cases are 0, 1, 5 and 8. Twelve cards are outside the implemented limit. Two, three and seven were not covered in the recorded primary count matrix.
- **Remaining chapters and footer — partial.** Supported copy, logo/footer settings in their respective templates, selected photos, responsive typography/crop and timing are editable. The approved sequence and slot structure are fixed. Independent layout/appearance, per-chapter transition assignment and more granular closing/footer controls are open.

### 13 · Connected transition editor

- **Done within one transition:** Inspect reel handoff in an actual timeline, select a card, choose zoom/cut and preview combined motion into the fixed receiver with supported fallback. Forward and reverse behavior are available.
- **Missing:** A general adjacent transition editor with simultaneous outgoing/incoming frames, explicit mappings, compatibility badges and explanations, independent overlap/duration/framing/mobile controls, dynamic adjacency, impact preview on reorder/remove/hide, and universal invalid-edge checks. The fixed narrative constraints avoid arbitrary invalid transitions. They do not implement this editor.

### 14 · Global appearance and brand

- **Done or partial:** Logo selection in Website settings for the supported template, palette presets, selected accent/surface/text colors with hex/swatch and contrast checks, heading font/scale/weight, body size, density, motion level/duration and a live interior-page preview. The cinematic homepage has its own approved look and narrower chapter controls. Admin light/dark never changes public branding.
- **Missing:** Complete identity editing for site name/mark/sizes/favicon/dark logo, full palette and semantic design tokens, independent responsive fonts/line-height/letter spacing, button/card/icon design settings, container widths and gaps, decorative motif intensity, loading mark, named theme creation/duplication/recovery/comparison, and a listing of every affected page and override.

### 15 · Responsive design editor

- **Done or partial:** Real desktop/tablet/phone widths with custom homepage width. Supported phone/tablet crop, headline scale, card-count overrides and simplified/static motion, plus interior density and selected settings. Limited clear defaults and reset, actual viewport preview and several desktop/mobile tests.
- **Missing or unverified:** Universal effective values and per-device copy/apply/reset; alternate images, arbitrary aspect ratio or size, alignment, layout, spacing, mobile header and pin control for every device. No central inspector-wide diagnostics for overflow, clipping, touch size or incompatible combinations. The complete 320/375/390/768/1024/1440/1920 matrix for all Studio routes has not been established.

## Sections 16–27 · Content, foundation operations and analytics

### 16 · Header, navigation and footer

- **Done or partial:** Edit ordered flat header links, approved logo and footer intro/link groups in Website settings. Saved draft uses the relevant renderer, and settings show samples. Internal paths and safe external links are checked. The homepage has separately editable selected CTAs and footer copy. Public information links and independent availability gates are retained.
- **Missing:** Nested menu tree, anchor/icon/accessible-label tools for every link, header variant and mobile-drawer editor, branded CTA variant controls everywhere, announcement bar scheduling/dismissal, governed shared contact/social/address settings, editable footer layout/background/legal controls, floating contact button, and actual unsaved device preview for every header/footer variant.

### 17 · Content collections

| Plan collection | Status |
|---|---|
| Pages | **Partial.** Search, slug, sections, basic SEO, version history, preview and release status. Broader visual create/duplicate/archive/restore and schedule/bulk tools are missing. |
| Care and facilities | **Partial.** Page content and care/shelter sections. No standalone inventory with verified availability, source/review and planned versus operating status. |
| Stories and articles | **Partial.** Story page content/sections. No article CMS with rich body, authoring metadata, tags, per-post SEO and scheduling. |
| Events | **Missing.** No event catalogue, scheduling/editor or registration management. |
| Gallery | **Partial.** Homepage cards and interior gallery entries plus approved media. Album collection, tags and dedicated consent-driven gallery workflow missing. |
| FAQs | **Partial.** FAQ entries in the page builder. No dedicated categorized/searchable FAQ collection. |
| Announcements | **Partial.** A notice section can be edited. No standalone priority, scheduled announcement or expiry system. |
| Team | **Missing.** No managed list of approved people and profiles with visibility/order controls. |
| Testimonials | **Missing.** No consent/review/publication workflow or testimonials collection. |
| Foundation details | **Partial.** Existing approved/static foundation information and selected editable copy. No central verified details form with shared contact and legal fields. |
| Transparency documents | **Partial.** Transparency and policy content/links. No approved document inventory, metadata, accessibility and publication controls as specified. |
| Reusable blocks | **Missing.** Page-scoped content can be duplicated. Shared blocks with usage and impact preview are absent. |

The released content is typed and constrained. A semantic rich-text editing workflow, general editorial scheduling, bulk actions and recoverable archives remain open.

### 18 · Form builder

- **Demo only:** Five fixed fictional intake forms, preview using the same two-step widget without submission, client/server checks, consent and notice stamps, stable references, mode at submission, local availability, visit blackout dates, durable rate limiting and idempotency. This pass added the availability preview. The underlying forms predate it.
- **Missing:** Configurable field types, field add/remove/order, keyboard field reordering, labels/placeholders/default/requirement/validation editing, conditional rules and cycle checks, configurable multi-step groups, restricted document upload, visual privacy classifications, customizable success/notifications and recipient routing, scheduling of availability, historical field-definition snapshots and schema publishing. A fixed schema version string exists. It is not an editor or archive of form definitions.
- **Missing or unverified:** Dedicated form-builder device view, guided preview for all states across every form and any real production submissions, messages or case handling.

### 19 · Common operational workspace

- **Demo only:** Role-aware queue counts, inbox pagination, reference/status/assignee/date filters and links to source case records. Existing case tools expose references, assignee, timestamps, preset notes, revision locks, state transitions, reasons and history.
- **Missing:** Saved operational views, richer sorting/filters throughout administration, next-action/due-date/task system, dedicated Overview/Documents/Notes/Activity workspaces, uploads and retention, cross-case bulk actions, authorized non-finance case CSV exports, and real communication history. The finance sandbox's audited CSV is separate.
- **Production status:** These case tools require local synthetic mode. Role enforcement and data minimization apply to that implementation.

### 20 · Admissions

- **Demo only:** Synthetic intake and inbox, stable reference, submission time and version/consent, assignment, human-reviewed status transitions, waitlist states, withdrawals, archive-like status, preset notes and actor/time/reason history.
- **Missing:** Real admission or applicant contact workflow, eligibility criteria management and approved public wording, capacity management, waitlist order/reminders/tools, private documents, free-text record notes and follow-up dates/tasks, correspondence and export, retention/access/correction/deletion handling, and full separation of approved versus actually admitted in a live case process. Eligibility rules and operating details remain foundation decisions.

### 21 · Visits and appointments

- **Demo only:** Local requests, proposed/confirmed/completed/cancelled/no-show states, assignee and date/time window, India dates, blackout dates, lead-time/horizon validation and a simulated notification path.
- **Missing:** Day/week/month calendar, configurable weekly schedules, hours, slot durations and lead time, capacity by slot, atomic shared-slot conflict prevention, rejection/rescheduling UI to the full design, staff calendar availability, manual booking, custom exception hours, approved visitor instructions, real reminders, communication templates and restricted calendar feeds/exports.
- **Important distinction:** The server validates a proposed date/window and saves a case transactionally. It does not reserve slot capacity across different cases, so the plan's double-booking acceptance is missing.

### 22 · Donations

- **Demo only, carried forward:** Separate INR finance desk, test one-time/monthly flow, bounded amount, domestic declarations, fictional supporters, test policy, signed simulated payments/webhooks, duplicate safeguards, net captured total/status filter, test acknowledgement download, simulated refunds/cancellation/renewal/reconciliation and audited synthetic CSV export.
- **Missing:** Live provider setup and verification, real donor records and privacy controls, anonymous giving, campaigns or targets, fuller date/currency/campaign reports and reconciliation dashboards, approved legal receipts/delivery/corrections, approval-separated real refunds, authorized recurring mandate management, masked integration health and editable acknowledgements. No real payment was enabled. Foreign collection, tax/legal wording and operational readiness are separate approvals.

### 23 · Volunteers and partnerships

- **Demo only:** Synthetic volunteer and partnership forms, interest/availability and enquiry category fields, case reference, assignment, permitted review transitions, preset notes/history and local per-queue counts.
- **Missing:** Real volunteer profiles/skills and actual contact intake, opportunity and approved role catalogue, capacity and schedule management, conflict checks, attendance, follow-up dates/tasks, communication templates, richer CSR proposals/organization records, and role-aware date-filtered reporting/exports.

### 24 · Unified enquiries

- **Demo only, added:** One mission-specific intake inbox over five underlying queues. Filter by type, reference, status, mine/unassigned and received dates. Sort and paginate, enforce access, and open original role-authorized records for existing status/notes/assignment/history.
- **Missing:** Production inbox, unread/read state, priority, arbitrary authorized assignee filtering, follow-up date, subject/message search or snippets, saved replies, actual replies/correspondence, reminder tasks, and cross-workflow relationships beyond links back to each source record. No finance/support queue integration.

### 25 · Notifications and communications

- **Demo only:** Sample submission/status messages in a local simulated outbox. Queued/retry/delivered/dead-letter states, duplicate guards and a case audit. Upcoming visit and queue counts exist as local dashboard links.
- **Missing:** Real notification center, unread/read state, watch preferences, required recipient routing and role subscriptions, editable templates and a safe placeholder UI, preview/test sends to authorized addresses, real email/SMS/WhatsApp adapters, application/visit/giving delivery and reminders, live retry workers and provider delivery evidence. Simulated “delivered” is a local test state.

### 26 · SEO and social sharing

- **Partial:** Editable page title, description and slug through CMS. Search-result sample, page-level canonical generated from the public path, a shared Open Graph asset on interior pages and sitemap from part of the published page list. Validation covers paths, uniqueness and some link/metadata rules.
- **Missing:** Dedicated SEO panel, separate SEO/social title and description controls, Open Graph image selection and actual social crop preview, global fallback and inheritance editor, canonical override, per-page index settings, redirects/loop tests, verified structured data editor and complete SEO/accessibility monitor.
- **Current indexing limitation:** The deployed code has a site-wide noindex header and a robots.txt rule disallowing all crawling. Production hosting does not imply SEO launch or an indexing-ready setup. Draft authorization is a separate server-side control.

### 27 · Reports and analytics

- **Demo only:** Existing case counts by queue/new state and outbox status. Existing sandbox finance totals and CSV, with restricted access.
- **Missing:** Measured visitors, unique visitors and trends, popular pages, device/source/campaign breakdowns, scroll and card engagement, form starts/completions/errors, conversions, production operations reports, production finance and campaign reports, field Core Web Vitals, error/integration dashboards, date comparisons/charts and most exports. No private-event analytics or fictitious traffic values were added.

## Sections 28–34 · Release controls, security, quality and architecture

### 28 · Drafts, publication, history and recovery

- **Done:** Explicit draft save/preview, revision checks, ready/failed states, server-validated release review with change summary and warnings, confirmed publication, author/time/number, prior live protection, release snapshot and audited rollback. Draft publishing/rollback is separate from roles, payment and operational data. Existing page and website version history remains in Payload.
- **Partial:** Validation covers important required values, allowed layouts and card bounds, paths/destinations, media approval/alt requirements where supported, limited small-image warnings and global color contrast. Change review lists affected pages and setting groups, with detailed field names in some cases. History and comparison are separate from a full release management center.
- **Missing:** Schedule/cancel/reschedule/revalidate publishing, named release notes, field-by-field old/new visual history across content, side-by-side public/draft/transition comparison, restore an individual property or section from history in Studio, and comprehensive heading/anchor, overflow, crop/provenance/consent, responsive, transition, CTA-availability, accessibility and unverified-claim preflight. Core guarded content release is done, full A5 acceptance is still partial.

### 29 · Roles, permissions and account management

- **Done or partial:** Existing roles, administrator-managed staff creation, account access boundaries, separate publish permission, role-checked draft/API/media operations, role-filtered navigation, sign-in/sign-out and local finance/intake separation. login lockout and server audit actions exist. Existing provider account controls should not be confused with a custom security workspace.
- **Missing or unverified:** Invitation acceptance workflow, deactivation/revocation workflow, per-module/record permission administration, optional separate design/review roles, configured and verified real email password recovery, staff MFA/re-authentication, session/device list, last-owner lockout guard, uniform audit coverage of sensitive actions and export/privacy workflows. A role check on an implemented route does not establish coverage for unbuilt analytics/exports/jobs.

### 30 · Settings, integrations, security and maintenance

| Group | Coverage and open work |
|---|---|
| Foundation | **Partial.** Existing foundation copy and identity. Shared verified contact/address, timezone/legal records configuration missing. |
| Availability | **Partial.** Separate local gates and public information states. Maintenance mode and approved announcement management missing. |
| Domain | **Partial.** Existing Vercel address and deployment configuration. Canonical primary domain/redirect administration and approved launch config not completed in Studio. |
| Integrations | **Missing as a workspace.** Vercel/PostgreSQL and object storage are infrastructure. Provider settings, health, masked config references, safe test buttons and live delivery/payment/analytics adapters are open. |
| Media/storage | **Partial.** Storage separation, size limits, approval and usage. Storage metrics and optimization job status absent. |
| Database and recovery | **Unverified or missing.** Migrations and managed PostgreSQL are in place. Restricted diagnostics, backup status, scheduled retention dashboard and verified restore drill are not evidenced by this release. |
| Import/export | **Missing.** No validated portable theme/page/preset import, preview or schema migration tool in Studio. |
| Feature controls | **Partial.** Independent local policies and auditing exist. Broader approved production module administration is open. |
| Security | **Partial.** Existing role checks and some authentication controls. Security dashboard, sessions, login activity, alerts and rotation workflow are absent. |
| Audit | **Partial.** Existing read-restricted CMS log, immutable-by-app release records and demo workflow/finance histories. Unified filter/search/export console and broader tamper-resistance/coverage are incomplete. |
| Privacy | **Missing as a staff workflow.** No data access/correction/deletion request queue, retention settings, consent release log or legal holds. |
| Error monitoring and system health | **Missing as a workspace.** Existing error states/logging and release numbers. No status/diagnostics dashboard, service monitoring, failed-job views or migration/compatibility console. |

### 31 · Accessibility, reliability and privacy

- **Done or partial:** Focus and keyboard controls, card dialogs, focus restoration in tested instances, labeled fields, errors/save/release states, responsive layouts and reduced motion. Scoped accessibility and permissions checks were run. Public rendering and private activity remain separated.
- **Done or partial:** Draft conflict protection and recoverability, preserved live release on failure, atomic release operations and local intake/finance deduplication and simulated retry. Upload errors and withdrawn references are handled in supported flows.
- **Missing or unverified:** Full WCAG 2.2 AA verification, a screen-reader review, comprehensive keyboard/contrast/target-size matrix, offline or durable failed-save recovery, repeated-edit and long-session memory testing, very-large-list performance and upload deduplication. Live privacy review, retention and correction/deletion processes are not implemented as workflows.

### 32 · Quality-of-life catalogue

- **Done:** Useful defaults, inline explanations and collapsible advanced settings, command palette keyboard shortcut, recent destinations, undo/redo and autosave for Studio working drafts, validation messages and responsive compact layouts.
- **Partial:** Global inheritance/reset only for supported properties, coarse comparisons and separate previews, some focus-safe/destructive confirmations, browser/device preferences in selected contexts, and empty-state guidance on some screens. Editor controls use labeled accessible inputs without a complete layout of custom shortcuts.
- **Missing:** Full before/after comparison, contextual tutorials/help center, search all settings by field/synonym, favorites, copying compatible styles, saved reusable presets/templates, guided setup, complete preferences for sidebar/density/last views, recovery-enabled trash and impact previews, and role-aware bulk actions.

### 33 · Intelligent configuration assistance

- **Done:** Deterministic sizing/zoom warnings on supported photos, responsive count/layout calculation, solid-color contrast checks and core publish validation with selected links.
- **Partial:** Required content/URL/media checks, selected inheritance and device adaptations, compatibility guards for existing motion, some accessibility checks and version/schema validation with migrations.
- **Missing:** Full responsive overflow/clipping/motion compatibility scanner, image-overlay contrast evaluation, index of potentially unused assets, visual dependency and performance analyzer, accessibility/completeness dashboard, unknown/unverified-content review suggestions, editor-facing migration and recovery assistant, and optional AI crop/alt/copy/SEO/theme suggestions.

### 34 · Configuration contract

- **Done:** Existing CMS remains canonical. Typed values, stable page/card/section identities where supported, independent draft/release history, validated public snapshot, server-side permissions, separated operational gates, scoped demo records and audit. Preview editing state is ephemeral and tied to authorized drafts.
- **Partial:** Website config carries a limited theme, media placement and preference model. Typed section choices and capabilities adapt the inspector for supported sections. The fixed homepage and restricted matching rules stand in for a generic registry and transition graph. Migrations preserve the data types this implementation handles.
- **Missing:** Original/rendition asset entities, full placement and design-token models, configurable transition entities, independent editable immutable form-schema version history, complete preference model, and a unified capability-driven registry with comprehensive dependency metadata, migrations and documented inheritance across all properties.

## Sections 35–38 · Roadmap, acceptance and scope

### 35 · Roadmap and delivery workflow

- A0–A10 are evaluated in the opening table. A0–A5 were the plan's first priority, with P1 and later work expected afterward. The initial deployment met the narrower goal of visual CMS editing and publishing. Deployment approval did not convert the remaining plan items into completed work.
- Bounded work, Git commits, release staging and execution checkpoints exist. The design spec's Antigravity/skill instructions were workflow guidance rather than website functionality. This audit does not certify tool or process items without direct evidence.
- The Studio's P1 additions were the unified synthetic inbox and existing-form preview. The pre-existing case, finance and delivery simulators were carried forward. Those simulators are distinct from a live operations deployment.

### 36 · All 35 acceptance scenarios

**Verified** below means the recorded checks address the core scenario. **Partial** means the plan's full scenario was not established. **Missing** means an implementation prerequisite is absent. **Unverified** means there is not enough test evidence for the requested result.

| ID | Status | Evidence and remaining gap |
|---|---|---|
| ADM-01 | Partial | Light/dark switch and reload persistence recorded. System mode is implemented. A complete system-mode persistence and readability check across screens and states was not established. |
| ADM-02 | Partial | Desktop/phone admin and real device widths were exercised. No complete desktop/tablet/phone matrix across every admin module. |
| ADM-03 | Verified | Homepage and interior heading edits updated private preview, saved and remained absent from the public page before publish. |
| ADM-04 | Partial | Swatches, contrast and unsaved color changes on actual interior pages were verified. General size and radius changes and selected-element parity are incomplete. |
| ADM-05 | Partial | Phone-only heading override and reset were exercised in the live canvas. Broader typography inheritance and a recorded desktop-isolation comparison were not established. |
| ADM-06 | Partial | Interior insertion, hide/show and undo were verified. Duplicate/reorder controls exist. General transition reconciliation and the complete combined scenario were not verified. |
| ADM-07 | Partial | Uploads, thumbnail, current file dimensions and crop were exercised. There is no retained master/rendition library and no complete portrait/landscape and multi-upload matrix. |
| ADM-08 | Partial | Focal adjustment changed crop samples, with keyboard/numeric controls and actual placement preview. Exact matching across every device/zoom/independent placement was not established. |
| ADM-09 | Partial | Fullscreen resolution/softness guidance is implemented. A recorded low-resolution upload through the entire fullscreen scenario was not established. |
| ADM-10 | Partial | Permission checks, usage records and protection of existing stored pixels exist. Replacement scope workflow and reference-aware trash are missing. A usage-report edge case is listed below. |
| ADM-11 | Unverified | Dynamic count is implemented. Main reported browser counts were 0, 1, 5 and 8. The exact 5-to-7 interaction scenario was not recorded in that suite. |
| ADM-12 | Partial | Zero, one and eight were exercised, with static/no-JavaScript fallbacks. Two and three were not recorded in the main count matrix. |
| ADM-13 | Partial | Reorder/disable, stable IDs and automatic calculation exist. Full interaction-during-reorder and disable/refresh scenario was not established. |
| ADM-14 | Verified | Two hover-selected cards were exercised and the chosen card carried forward into the actual next chapter. |
| ADM-15 | Partial | Touch/focus selection and keyboard-operable cards are supported. Equivalent handoff across touch devices, focus and activation was not established by the main recorded suite. |
| ADM-16 | Partial | Configured and deterministic fallback selection are implemented. Complete no-interaction verification for default, empty, stale and disabled-card cases was not recorded. |
| ADM-17 | Partial | Reverse scroll retaining the chosen card was exercised. Holding the committed selection is implemented. The full pointer movement/reverse/new-selection combination across devices was not established. |
| ADM-18 | Partial | Timeline, progress samples and transport exist. The main Studio test exercised reel handoff and 100%. Parity at every checkpoint, with every transport mode, was not established. |
| ADM-19 | Unverified | Listener cleanup and viewport handling are implemented. No recorded repeated resize, navigation, reopen and memory/listener soak test. |
| ADM-20 | Missing | The receiver is fixed. There is no editor that removes/reorders it and previews or validates the resulting dependency. |
| ADM-21 | Verified | Reduced-motion behavior, operable content and static/no-JavaScript fallback were exercised in the cinematic browser suite. |
| ADM-22 | Partial | Invalid draft protections and release errors were exercised. Recoverable browser interruption and failure injection for every save path were not established. |
| ADM-23 | Verified | A stale revision received a conflict and did not overwrite the newer saved draft. |
| ADM-24 | Verified locally | Review, media approval and explicit publish updated a local public page. Hosted routes and preview were smoke-tested. A new real production content release was not used as a test fixture. |
| ADM-25 | Verified locally | Failed/stale release protections and rollback were tested in the isolated local stack. Website snapshot and operational policies are separated. |
| ADM-26 | Verified | Guest access to the private preview and Studio draft API was blocked locally and on the Vercel rollout. |
| ADM-27 | Partial | Navigation and search appearance previews and the existing fictional form preview work. Configurable schema-version changes and preservation of older answer labels were not implemented. |
| ADM-28 | Verified in demo | Synthetic tests exercised intake, assignment, case/history isolation and statuses. Production submissions were not part of this test. |
| ADM-29 | Missing | Validation of an individual fictional date/window exists. Shared-slot reservations and conflict/capacity tests are missing. |
| ADM-30 | Verified in sandbox | Signed simulated events, duplicate safeguards, receipts/statuses and test-only actions were exercised. Real payments are gated. |
| ADM-31 | Partial | Selected guest, role, API, media and sandbox access checks passed. No full unauthorized CRUD/search/export/download checklist across all modules or production logs. |
| ADM-32 | Partial | Scoped axe and keyboard checks, focus, accessible card dialogs and mobile inbox checks were recorded. Full screen-reader and cross-app audit was not done. |
| ADM-33 | Partial | Relevant loading, empty and error states are implemented. No recorded complete disconnected/recovery and edge-state suite. |
| ADM-34 | Unverified | There are bounds and debouncing where needed. Large-media and repeated-edit responsiveness/leak tests are missing. |
| ADM-35 | Unverified | Preview shares rendering code and local privacy checks passed. No recorded identical-configuration public/draft screenshot comparison at several matched progress states. |

- **Recorded evidence:** Production build, type checks, lint, 19 database/application tests, seven cinematic tests and two primary Chromium suites. There are captured screens for the editors, crop, appearance, release review, theme and local intake. These numbers count executed tests. They are not a count of passing specification rows.
- **Still missing:** Full visual capture matrix and a recording of the complete requested editor scenario, an observed first-time staff usability test, full screen-reader review, manual accessibility/security/performance coverage and unresolved acceptance cases. Release deployment checks verified staff sign-in and the real preview, separate from synthetic local publication and operational tests.

### 37 · Non-negotiable rules and expected deliverables

- **Verified in the actual release:** Typed saved configuration for implemented controls, shared renderers, adaptive cards within the supported count, actual active-photo selection, keyboard operability and static fallbacks, guarded drafts and releases, separate operation and payment gates, approved image-and-type public narrative and owner-approved Vercel rollout.
- **Partial:** Accurate visual feedback for configurable settings is present in the main paths. Many planned settings have not been exposed, preview parity is not established everywhere, and the full accessibility/reliability/privacy checklist is incomplete.
- **Delivered:** Baseline gap analysis, described P0/P1 implementation slices, named routes and local setup, public and private production smoke checks, local test results and screenshots, rollout notes, and outstanding constraints.
- **Remaining deliverables:** General motion and transition workspace, advanced media UX, comprehensive global and responsive controls, remaining content/forms/operations/integrations, richer role and release tooling, recordings and full QA. The inspiration products are design references rather than feature-equivalence commitments.

### 38 · Execution prompt and document decisions

- The prompt prioritizes A0–A5, preserves the current backend/public design and asks to continue into P1 where feasible. It does not remove any open P0 requirements. Broad scope below the first implementation milestone was not silently completed.
- Proposed route names, token values, diagrams, registry YAML and examples were treated as design guidance. The recorded outcomes above address actual functionality. Optional variants and optional AI are described as absent where relevant, with no claim that they were mandatory for the deployed release.
- Real facility/capacity/eligibility, privacy retention, legal and fundraising approvals remain foundation decisions. Hosting the editing application did not approve those items or enable intake/real payments.

## Concrete limitations found during this audit

1. **Production operations remain unavailable.** The intake, case inbox and finance simulator explicitly require loopback local mode. Vercel provides the website CMS and release tools rather than a live case/finance workspace.
2. **Public indexing remains off.** The code applies a site-wide noindex header and disallows crawling in robots.txt, even though the site is online.
3. **One media usage edge case is incomplete.** The published usage panel applies the card limit before filtering disabled cards, while the public renderer filters enabled cards first. When an earlier card is disabled and the visible count is limited, the panel can miss a later card that is actually public. This finding comes from comparing the code paths. It was not reproduced in a new browser test for this audit.
4. **Visit capacity is not enforced across cases.** A valid selected date/window and a successful individual case update are not proof of remaining shared capacity.

## Evidence

- Plan supplied by the owner, *Aashrayalaya Studio — Admin UI/UX & Functional Design Specification*, sections 0–38. [Repository copy](https://github.com/kalashagnihotri/aashradevango/blob/f854188/docs/21-ADMIN-DESIGN-SPECIFICATION.md)
- Deployed source and scope change from the previous checkout. [Deployed commit](https://github.com/kalashagnihotri/aashradevango/commit/f854188) · [Studio implementation and captures](https://github.com/kalashagnihotri/aashradevango/blob/f854188/docs/22-STUDIO-IMPLEMENTATION.md) · [Production rollout checkpoint](https://github.com/kalashagnihotri/aashradevango/blob/4696496/docs/18-STATUS.md)
- CMS routes, role guards, and local operations implementation. [Payload routes](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/payload.config.ts) · [CMS permissions](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/cms/access.ts) · [Local operation guard](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/operations/storage.ts) · [Case actions](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/operations/service.ts)
- Media and published settings code. [Media configuration](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/cms/media.ts) · [Usage panel data](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/cms/media-usage.ts) · [Cinematic renderer](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/cms/studio-cinematic-render.ts) · [Crawler rules](https://github.com/kalashagnihotri/aashradevango/blob/f854188/src/app/robots.ts) · [Site-wide headers](https://github.com/kalashagnihotri/aashradevango/blob/f854188/next.config.legacy.mjs)
- Executed automated and browser scenarios. [Studio browser tests](https://github.com/kalashagnihotri/aashradevango/blob/f854188/scripts/qa-studio.mjs) · [Cinematic browser tests](https://github.com/kalashagnihotri/aashradevango/blob/f854188/scripts/qa-cinematic.mjs) · [Synthetic intake tests](https://github.com/kalashagnihotri/aashradevango/blob/f854188/tests/operations.test.ts) · [Sandbox finance tests](https://github.com/kalashagnihotri/aashradevango/blob/f854188/tests/finance.test.ts)

## Preview coverage by editor · 9 December 2026

| Settings | Before-save preview | Review path |
|---|---|---|
| Homepage chapter copy, actions, footer, typography and timing | Actual homepage canvas. Chapter names also update the outline. Use the animation timeline or scroll at the selected device size. | Review saved homepage and publish from the staff workspace. |
| Homepage photo slots, cards, crops and placement | Actual homepage canvas. Use the photo dialog to inspect description and caption, and the device selector to review crops. | Review the draft placements in Media Library and approve uploaded media before release. |
| Interior page content, navigation label, layout, spacing, photos, videos, motion and visible sections | Actual page canvas. Use Interaction mode to scroll through movement. | Save the draft, then review and publish from the staff workspace. |
| Interior page address and search details | Search-result example in Page Studio and the Payload record. The Payload record controls the address. | Review internal destinations after an address change. |
| Website navigation, footer, header action, theme and logo | Navigation and appearance settings include live samples. The Appearance Studio and editor device controls cover layout and device checks. | Compare the saved draft with the intended pages and publish together. |
| Admission, enquiry, volunteer and visit availability | Form Studio rehearses the visitor flow without submitting a request. | The operations policy controls whether visitors can submit. |
| Creative assets and file-specific crops | Media Library previews the selected image and common homepage crops. Usage links show saved or published placements. | Review the actual page placement and asset approval before release. |

When adding a control, verify the unsaved preview, the saved draft and a separate guest view. For a control without an on-page visual effect, use an appropriate sample or workflow rehearsal.
