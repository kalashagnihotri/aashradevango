# CMS and administration platform specification

## Product goal

Non-technical authorized staff can edit, preview and publish the public site without a developer and manage incoming public requests. The site must be genuinely configurable without becoming a fragile unrestricted drag-and-drop editor. Prefer Payload CMS native collections, versions, draft/preview and auth extensions (subject to M1 compatibility/security spike); build custom views only where native UX does not meet requirements. Do not create a second admin authentication stack or an unrelated React dashboard merely to look premium.

## Navigation and screens

| Module / proposed URL under `/admin` | Screens and essential controls |
|---|---|
| Overview | Current publication/operational status, assigned task counts, unread request counts, last release, shortcuts. No fabricated charts, no unauthorized details. |
| Website / Pages | Search/filter by title, slug, status; home/system/custom pages; content editor, section order, device preview, versions; draft/publish controls. |
| Website / Navigation & footer | Ordered link groups, approved route/link targets, visibility, CTA labels, validated footer/contact. System legal links and skip navigation protected. |
| Website / Theme | Palette/token editor, font presets/scale, spacing density, approved button/section variants, contrast checker, responsive preview, reset section/global, save draft. |
| Website / Media | Search/filter asset type/provenance/approval, upload with validation, crop/focal controls, alt/caption, rights, used-by references, safe archive/withdrawal. |
| Content / Services & life | Categories, service facts/state, FAQs, activities, approved images and review notes; publishing validation. |
| Content / Stories & gallery | Draft articles/updates, media and captions, publish/archive, no artificial testimonials. |
| Content / Transparency & policies | Verified registration/disclosure docs, approved notices, version/effective date, reviewed facts. Public files redacted. |
| Requests / Admissions | List/filter/search assigned data; status, assignment, timeline, notes, approved contact response, archive/retention. No resident/medical record system. |
| Requests / Visits | Preferred times, pending/confirmed/rescheduled/cancelled states; approved capacity/time policy; safe confirmation. |
| Requests / Volunteering | Interest/application queue, screening steps/decision, assigned reviewer, contact, archived. |
| Requests / Enquiries | Categories, assignment, reply/outcome, spam handling. |
| Finance / Donations | Disabled banner if policy off; test/live clearly segregated; orders/payment/refund/receipt/reconciliation, verified totals, access-controlled exports. |
| Settings / Forms | Approved schema registry, labels/help/options/required within safe bounds, versions, consent notice and destination queue. No unrestricted sensitive-field builder. |
| Settings / Operational readiness | Independent activation policies, compliance evidence, approved actors, review and audit. Not coupled to theme/content publish. |
| Settings / Users & roles | Invitations, roles, MFA/session requirements, revoke access, least privilege. No public account creation. |
| Settings / Audit & operations | Filter audit trail, releases, system health/redacted errors, backup status and privacy request queue. |

### Admin experience standards

Desktop left nav grouped by function, clear page titles/breadcrumb, action row, filter/table, detail drawer or dedicated detail page; no giant marketing UI, excessive cards or animation. At tablet collapse nav to accessible menu; phone supports essential inbox review and status update, editor preview uses full screen or tabs, table becomes labeled stacked items (do not silently hide essential columns). Keyboard focus/error handling; unsaved changes warning, loading/empty/error states, persistent filters only if non-sensitive. No auto-selection that performs financial/destructive changes. Empty work queues say what will appear once approved.

## Roles and permissions

RBAC enforced on server, collection/record/field as appropriate; UI hiding is not security. See 12/13 for specifics. Small team may assign multiple roles to named accounts; never shared credentials. Roles are composable, default deny. Owner may approve split privileges; no role can bypass finance policy by editing content. Sensitive detail access is scoped; audit exports and changes. Admin platform isn't a clinical system.

| Role | Allowed | Explicitly excluded by default |
|---|---|---|
| Site owner / administrator | Invite/manage staff; configure infrastructure-facing settings; appoint publishers/compliance approvers; approved release/operational actions | Not automatically granted all applicant or financial details; assign explicit roles. No raw secrets exposed in UI. |
| Content editor | Edit drafts, upload approved media candidates, theme/section drafts, preview | Publish, change gates, access personal requests/finance |
| Publisher | Review verified content/asset approvals; publish/rollback site releases, including permitted theme changes | Enable payments/operational gates; read private intake unless another role |
| Admissions coordinator | Assigned/admission queue, contact details, human assessment notes and statuses | Finance, unrelated queues, global theme or system policy |
| Visitor/volunteer/enquiry coordinator | Assigned queue(s), date request/confirmation, screening and response | Other sensitive queues; finance; publishing |
| Finance operator | Authorized payment metadata, settlement/reconciliation, ordinary receipts, approved refund initiation | Changing legal eligibility, access to admissions, manual mark captured |
| Compliance/finance approver | Verify gate evidence, approve live payment/tax/foreign policy, refund authorization; audit | Arbitrary payment state alteration or release bypass |
| Auditor / read-only | Explicitly scoped logs/release/report read with redaction | Changes, full PII export by default |

## Configurability contract

### Three layers

1. **Global theme primitives + semantic roles**: color values, approved font family/weight, default size scales, spacing, button shape, neutral surfaces and motion intensity.
2. **Page options**: approved theme variant, content width/layout density, page SEO/description, ordered section references and visibility. System page types retain required structure and policy notices.
3. **Section options**: allowed variant, color role, heading/body/caption, CTA and media relations, spacing preset, alignment, columns, responsive overrides, bounded typography and optional motion preset. Local overrides explicitly show inherited value and reset option.

### Config matrix

| Control | Type and suggested bound | Policy / validation |
|---|---|---|
| Colors | `#RRGGBB` primitives, approved semantic roles; section theme preset | Contrast test all text/control states, including overrides. No raw CSS expressions/URLs. Header/logo variant verified. |
| Fonts | Whitelisted local font family presets, allowed weights/italics; heading scale 0.95–1.15; body default minimum 17px public | Font license and bundle review for added preset; no arbitrary remote font URL; relative sizes support zoom. |
| Spacing | Named tokens from 03; section density `compact/normal/airy`; optional per-breakpoint token override | No negative margins or arbitrary position; no overlap, forced fixed height, hidden focus. |
| Size / layout | Approved widths `prose/contained/wide/full`; approved columns/layout variants and image ratios; max line lengths | CMS cannot set fixed viewport height, raw grid coordinates, overflow:hidden on content or arbitrary z-index. |
| Buttons/links | Primary/secondary/text variants, labels, internal route relation or safe external HTTPS/mailto/tel | Validate schemes; no `javascript:`, unsafe redirects or fake actions; legal/status CTA text from policy. |
| Media | Asset relation, crop ratio, focal point 0–1 x/y, caption/alt, optional decorative flag | Approved assets only; provenance label required when appropriate; image dimensions. Video click-to-play, captions/transcript if meaningful. |
| Section | Stable id/type/schemaVersion, reorder, visibility, duplicate as new ID, bounded variants | Required blocks, one H1, allowed page types and slots, max 24 blocks/page (review increase), no orphan links. |
| Motion | Whitelisted presets `none/micro/imageReveal/headlineAccent/depth/shelterScene`; `off/low/standard`, duration in preset-defined limits | OS/user reduce wins; no arbitrary JS/CSS/keyframe/shader or continuous autoplay. Forms/static by default. |
| Responsive overrides | Mobile/tablet/desktop preset selection for approved options | Semantic content same in DOM; cannot hide legal/essential info at a breakpoint. Validate at 320/390/768/1024/1440 and long copy. |
| SEO | Title, description, social image relation, approved canonical path, optional noindex for editorial | No external canonical except authorized migration; operational routes/private content fixed noindex/no-store. |
| Navigation | Drag/reorder approved entries, nested groups max 2 levels, labels/visibility | Visible mission, admissions, contact route and legal accessibility preserved; no dead/unpublished internal links. |
| Form configuration | Versioned predefined fields/labels/options/required/help/order; explicit sensitive classification | Server validates with exact version; no arbitrary HTML, executable logic, government ID or health uploads in initial intake. |

“Everything configurable” means text/media/layout variants/font sizes/colors/spacing/motion/settings through typed bounded controls. It does **not** mean unconstrained CSS editing, security rules, payment amount override after checkout, code execution, or deleting critical workflow/notice elements. New section type requires a developer implementation and migration. No drag-and-drop visual canvas until normal editor meets all requirements; design for future extension.

## Block registry

Each definition declares schema version, allowed page types, required data, defaults, permitted variants, preview thumbnail, edit form, public renderer, fallbacks and migration. No dynamic import path from CMS input. Unknown types/schema versions fail publish; existing public release remains valid. Blocks use stable IDs for keys, animations and edit history.

| Block | Core editable data | Variants / constraints |
|---|---|---|
| heroEditorial | eyebrow/location, heading, summary, image, label, CTAs | split, landscape; exactly one page H1 |
| pathways | 2–4 link entries | list/inline; valid destinations |
| editorialSplit | title, body, image, caption, CTA | image left/right, no hard aspect crop hiding subject |
| richText | semantic rich content | prose/wide; sanitize links, restrict embedded media |
| serviceIndex | referenced service IDs, heading/summary | list/editorial, each status rendered |
| shelterStory | heading/body, scene ID, poster, theme, caption | approved symbolic scene only; static fallback required |
| editorialGallery | asset refs, caption/layout | mosaic or grid, no auto-play |
| admissionGuide | policy relation, step copy, CTA | policy state enforced; no automatic approval |
| participation | support/volunteer copy, approved links | split/list, gate-aware |
| updatesList | category/count, title | only published entries, hidden if empty |
| trustDisclosure | document refs, status text, contact refs | verified only; cannot invent approval |
| closingInvitation | heading/body, CTAs | solid theme, gate-aware |
| faqList | FAQ references/groups | accessible disclosure/list |
| formEntry | form kind/version, title/help | fixed schema registry and operational server gate |
| location | approved location data, directions, optional map link | no fake pin; lazy optional map |
| policyNotice | reviewed text/version | required on relevant pages, not removable |

## Editor interactions and publish model

- Page editor: left outline/blocks, center selected fields (or tabs), right preview or full width, responsive device switch 390/768/1440; no hidden changes. Use accessible reorder controls (up/down) in addition to drag; duplicate uses new ID. Per-field help, character count and soft overflow warnings. Preview external links safely; form/payment interactions in preview are disabled or use explicitly isolated test mocks.
- Saving updates **draft**, not public data. Optimistic concurrency/revision (reject stale updates with compare/reload). Autosave draft only; show saving/saved/unsaved/offline/error. If edit session expired preserve safe non-sensitive draft locally only if designed securely, otherwise warn and recover server draft.
- Publish workflow: editor saves/reviews -> publisher checks preview/validation -> server builds coherent immutable `SiteRelease` from approved page/theme/nav/service/story/asset/policy content versions or sanitized snapshot -> validates references, required blocks, URLs, contrast, truthfulness approvals, no PII, schema version -> atomic transaction sets `activeReleaseId` -> revalidate public route/cache/sitemap -> audit actor/revision/time. Public renderer resolves one release per request. Initial implementation may publish entire small site snapshot; avoid complex distributed workflow. Payload document versions alone do not guarantee coherent cross-document releases; test explicitly. Media URLs immutable/versioned to make rollback coherent; withdraw privacy-sensitive assets independently and ensure old release cannot expose them.
- Preview reads authorized draft state, not public release; short-lived authenticated preview, origin allowlist for iframe messaging, noindex/no-store. No broad public preview token. No private intake data included. Same renderers and validators as public; preview indicates conceptual/disabled states and uses no real submissions.
- Rollback creates a new audit entry pointing to a compatible prior release, validates active restrictions and current withdrawn assets. Never restore old live payment permissions or rejected/withdrawn personal media. Feature gates and approved legal notices are authoritative separately; disabled states enforced at API and UI even if older content references an action. Data migration rollback procedure in 17; content rollback is not DB rollback.

## Critical editor acceptance cases

1. Change heading length and image crop; preview mobile/desktop; save; anonymous user still sees old release; publish; public shows new coherent release and correct cache; undo via version/rollback.
2. Hide/reorder optional block; no blank gap; required hero/policy/contact cannot be removed. Duplicate block gets unique ID. Reject unsafe script/URL and low-contrast theme.
3. Two editors editing same revision: stale save/publish cannot silently overwrite. Failed publish leaves last good release and logs reason.
4. Editor role cannot publish or access admissions; publisher cannot enable donations through content. Direct API and Local API calls tested with unauthorized users.
5. Revoke asset permission; remove current and prior public exposure (CDN invalidation) and block unsafe rollback. All media used-by references visible.
6. Manage each workflow with test records: assignment, state transitions, status history, search, pagination, note, response, role-scoped export, audit. No PII in dashboards for unauthorized role.
