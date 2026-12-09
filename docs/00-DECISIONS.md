# Decision register and approval gates

**Status:** Owner-approved facts + proposed baseline; not launch authorization. IDs are stable. Record changes with date, owner and impact. Unresolved facts must never be invented to unblock a task.

## Confirmed (owner statements)

| ID | Decision |
|---|---|
| C01 | Name: AASHRAYALAYA SEVA FOUNDATION. Location: Mehre, Barsar, Hamirpur, Himachal Pradesh, India. Verify postal spelling/address and coordinates before publication. |
| C02 | Newly registered, no existing website/social presence. Design for the intended mature institution; public copy must reflect what is actually available. |
| C03 | Free elder care, no fees charged to residents; supported by charity. |
| C04 | Main audiences: elderly people, families/applicants, prospective visitors, donors, volunteers and supporters. |
| C05 | Public functions: admission applications, visit requests, volunteering, donations, contact and information. |
| C06 | English only at launch. No language switcher. |
| C07 | Admission eligibility not finalized; configurable, no automated approval/rejection. |
| C08 | Build donation functionality but enable only when legally and operationally ready. |
| C09 | Admin scope: website CMS plus public applications, bookings, donation records and enquiries. No clinical/resident management system. |
| C10 | Visual identity blends Himalayan nature, Indian cultural/spiritual influences and inclusion. User wants extraordinary but restrained, responsive UI and meaningful GSAP/Three.js. |
| C11 | Selected working logo: `../assets/brand/approved-logo-reference.webp` (forest-green A, house/mountains, leafy gold branch, supporting hand, full wordmark). No other logo is approved. |
| C12 | ChatGPT handles planning/research; Codex handles implementation. User reports skill installation complete. Keep context use efficient. The dated authorization below records the approved scope. |

## Implementation baseline and production review

| ID | Recommendation | Why / impact |
|---|---|---|
| P01 | Editorial creative direction, “A place to belong.”; contour/threshold motif; no luxury or pity framing | Connects the logo to the website without making every section branded or ornate. |
| P02 | Newsreader + Source Sans 3, forest/ivory palette with restrained gold, accessible semantic tokens | Reversible through theme editor; production font licensing and contrast testing required. |
| P03 | Homepage with human-first hero and one optional lower-page 3D scene, not a pinned all-page scroll world | Good storytelling, accessibility and mobile performance; if prototype fails, use static or CSS/SVG version. |
| P04 | Next.js App Router + TypeScript + Payload CMS + PostgreSQL; single modular app | Avoid rebuilding auth/CMS/draft/version infrastructure. Verify package compatibility before scaffolding. See 11. |
| P05 | Section registry, approved layout variants, typed tokens, preview and atomic site release pointer | Fully configurable without layout/privilege corruption. |
| P06 | Minimal public intake and staff case workflow; no public accounts or medical documents at launch | Reduce friction and privacy risk. If more details necessary, collect via approved secure process after human contact. |
| P07 | Appointment requests rather than guaranteed slots initially; staff confirms and handles availability | No false confirmation of visit before staffing/location readiness. |
| P08 | Payment adapter; initial domestic INR only when approved; test mode in staging; recurring, refund, receipt and reconciliation support | Provider and compliance gates are required; no promise of current approval. |
| P09 | Role-based operations, invited admin users, MFA through vetted provider or proven equivalent, audit records, independent operational feature gates | Limit sensitive record access; no public signup. |
| P10 | Managed Node hosting, PostgreSQL and durable object storage; India region where feasible following legal/contract review | Cost/availability/vendor choice pending. Avoid relying on ephemeral disk. |
| P11 | WCAG 2.2 AA target, Core Web Vitals good thresholds, explicit performance budgets | Required for audience; targets, not claims of conformance. |
| P12 | Staged delivery: verified information site and interest/contact first; actual applications/visits/volunteers only when ready; donations last | Build final-state capability without publishing unverified facts. |

## Unresolved decisions and owners

| ID | Owner must supply / validate | Blocks |
|---|---|---|
| U01 | Registered legal name/entity type, registration identifier, date, verified certificates; authorized trustees/contacts | Legal and transparency copy; public claims |
| U02 | Precise postal address, location pin, phone, official email, working hours, domain | Contact/visit launch, local SEO |
| U03 | Site availability, operational status, capacity and staffing; verified service list and scope of medical support | Care service availability; admission/visit activation |
| U04 | Eligibility/assessment criteria, referral path, waitlist rules, contact SLA, consent text | Actual admissions; interest form approval |
| U05 | Visit policy, accessibility needs, time windows, assigned staff and confirmations | Booking activation |
| U06 | Volunteer minimum age, safeguarding/background check process, supervision and role availability | Volunteer application activation |
| U07 | Bank account, provider KYC, applicable charitable registration/tax provisions, current donation receipt/reporting rules, domestic/foreign source restrictions | All live fundraising; tax claims; foreign contribution |
| U08 | Data fiduciary/controller responsibilities, privacy notice, retention, deletion/rights process, vendor contracts and breach response | Real personal data collection |
| U09 | Logo vector refinement, trademark similarity check, usage rights, asset approvals, final brand copy | Final production identity (not local prototype) |
| U10 | Budget, hosting region/processor arrangements, domain/SSL, backup targets, admin identities and responsibilities | Production infrastructure |
| U11 | Actual photography and releases, signed staff/facility evidence, event/news content | Verified facility/resident/gallery publications |
| U12 | Review desktop/mobile static art direction and 3D prototype, then approve motion | Production design and motion rollout |

## Operational feature policy (not CMS cosmetic toggles)

| Feature | Default production state | Activation evidence |
|---|---|---|
| Public informational pages | Draft until reviewed; publish independently of operations | Legal identity/contact copy and assets approved |
| General enquiry | Off until contact channel and privacy process approved | U02, U08 |
| Admission | `information_only`; optional `interest_open` then `application_open` | U03/U04/U08 as appropriate; never imply admission guaranteed |
| Visit | `information_only` then `request_open`; no promise of instant booking | U02/U03/U05/U08 |
| Volunteer | `information_only` then `application_open` | U06/U08 |
| Domestic one-time donations | `disabled`; test only on staging | U07/U08, provider test/reconciliation/authorized approval |
| Recurring giving | Disabled separately | Active domestic policy plus mandate/cancellation/refund support |
| Foreign-source donations | Disabled; not activated by currency or nationality inference | Specific current legal approval and verified compliant banking/workflow, explicit separate implementation review |
| Tax-deductibility/benefit claims | Off | Verified applicable approval and reporting procedure |
| 3D | Optional, can be turned off globally | U12 + performance/accessibility acceptance |

Administrative feature changes are authenticated, capability-scoped, audited, and cannot be activated merely by changing labels or a CMS page. Public endpoints enforce the same gate on every request. Rollback of design/content must not re-enable operations.

## Approval gates

- G0: owner accepts planning baseline, chooses tech recommendation and milestone M1.
- G1: verified local dev stack and initial content schema; no real submissions.
- G2: static homepage concept accepted in desktop/mobile; then visual development.
- G3: site CMS, editing and preview/publish demonstrably safe.
- G4: workflows approved/tested with fake data; operational readiness separately approved.
- G5: motion prototype meets budgets and is accepted; fallback remains default if not.
- G6: release audit and operational owner sign-off; legal gates control each feature individually.

The local implementation authorization below supersedes the planning gates for M1–M9. No legal or technical compatibility certification is implied.

## Local implementation authorization · 3 December 2026

The owner approved M1–M9 for local development and synthetic testing. Use the proposed stack and creative direction. Owner visual sign-off, legal approval, real intake, live giving and production release remain pending.


### Local technical and design decisions · 4 December 2026

- Retain Next.js App Router, Payload and PostgreSQL. The demo pins Node 24.23.0, Next.js 16.5.0, Payload 3.94.2 and uses bundled PostgreSQL 18.7 on loopback.
- Use the owner-supplied horizontal lockup and portrait opening. The landscape comparison remains in the review evidence. Portrait placement keeps the visitor’s next step near the mission and retains a view of the foothills.
- Use the supplied Shelter study as the still image. Eligible desktop browsers can render a procedural doorway and four green ridgelines tied to native scroll.
- Run payment and notification adapters in the local simulator. External provider test keys, verified delivery channels, real data and production activation remain separate decisions.

### Storyboard follow-through · 4 December 2026

The local design uses the planned chapter order and two foreground editorial reveals. The Shelter uses a scroll-scrubbed timeline within its chapter. Mobile and reduced-motion visitors receive the reading layout and still art. The CMS supports approved motion, crop, hero and footer options. The approved logo and supplied illustration pack remain the visual source. Owner sign-off on the design and motion is pending.

### Homepage visual review gate · 4 December 2026

The owner paused feature development and requested two local homepage concepts for visual approval. Threshold and Courtyard remain review routes. Continue visual work across the public site only after the owner selects a direction. The current homepage continues to use published CMS release 4.

### Photographic motion study · 4 December 2026

The owner requested stronger native-scroll storytelling and removal of the exterior model. Through the Door uses a portrait aperture, chapter text handoffs, a floral reveal, a photographic foothills zoom and a manipulable collage. Existing Shelter presentations use image art. Owner review precedes wider adoption of the new composition.

### Through the Door motion variation

The owner approved the preview's visual direction and requested more differentiated movement. Arrival retains the pinned portrait transition. Purpose blooms once on entry, Shelter uses layered parallax in the normal page flow, the gallery moves with selection, and the invitation draws its contours once.

### Advanced motion atlas and symbolic Shelter walkthrough

The owner requested the atlas experiments and explicitly asked to prototype a spatial walkthrough. The local motion lab tests a botanical rift, perspective doorway crossing, and scroll-transformed photo composition in isolation. Through the Door uses the same scenes for owner review. The 3D doorway and valley are symbolic concept imagery. Release 4 still controls the published local homepage and its photo-based Shelter.

## Cinematic V2 continuation · 5 December 2026

- The independent application serves the approved eight-chapter Cinematic V2 design at the public root. The prior project remains a separate source.
- The five photographs and approved palette carry forward. Native scroll controls their 2D movement. The legacy experimental Shelter uses a still photograph.
- Payload publication, staff access, operational policies and PostgreSQL use the previous application architecture. The cinematic page uses the published motion setting and published information routes. Its approved chapter copy and art direction live in source.
- The independent local defaults are port 3001 for Next.js and port 55438 for PostgreSQL.

### Homepage photo cards

The collage and reel share an ordered set of up to eight photo cards. Staff edit the count, images, titles and descriptions in Website settings and use the existing preview and release workflow. An empty card list uses the four original cards. An explicit zero count hides both card chapters. Visible photo cards remain operable during transitions and open in a keyboard-accessible dialog.

Media Library previews the collage, reel and expanded photo crops as soon as staff select a file. Staff can compare desktop and phone layouts, change the preview card count and adjust the asset’s focal point. The reel carries the photo under the pointer into the following scene, using a visible focused card or the nearest card to center when the pointer is off the cards.

### Staff website editor

Website settings separate homepage cards, navigation and footer, and appearance. The homepage tab shows the current editing order with thumbnails and visibility. The device preview loads the private saved homepage, where staff can scroll the real site at phone, tablet and desktop sizes. The Media Library sets the focal point on the source photo and updates the crop previews before upload. The existing release workflow continues to control publication.

The staff interface offers a cream, sage and forest light palette and a deep-green dark palette. The browser remembers staff members' choice from the admin toolbar or sign-in. Gold is decorative, amber accompanies review text, and blue marks keyboard focus. The existing foundation logo identifies the sign-in and dashboard links.

Website settings provide immediate previews for homepage cards, navigation, footer, logo and interior-page appearance. Staff can type a hex code or pick a swatch. The appearance sample uses the same contrast rule as publishing. The card-count dropdown uses the existing numeric setting and offers the available card counts. The page address editor shows an example search result.

### Studio design implementation

The owner supplied the [Studio design specification](21-ADMIN-DESIGN-SPECIFICATION.md) and requested working previews and fewer steps for routine editing. The Studio stores homepage overrides in the existing versioned Website settings. The source templates retain the eight approved chapter positions and their defaults. Interior pages keep their existing section types and version history. The admin theme remains a personal preference, and the local synthetic operations workspace remains governed by its own roles and policies.

### Public interior page layouts

The owner approved the homepage and moved development to the interior pages. The implementation recommends Story, Guide, Directory or Document based on the page’s purpose. Editors can override the layout and section index, shorten the breadcrumb label, and choose a placement crop. The existing CMS preview and publication flow applies to those choices and to the shared interior header button.

### 8 December 2026 — Cinematic Studio controls and review

Use `aashradevango/development` for the cinematic changes. Keep the approved chapter order and native animation, reuse the Studio inspector and media picker, and let each slot control its source, description, caption and framing. Preserve explicit gallery overrides. The owner chose a visual Vercel preview while retaining the existing production deployment.

### 9 December 2026 — Staff workspace

Keep frequent website work visible and place operational queues and the complete directory behind native disclosure controls. Reuse the disclosure component in both Studio editors. The optional demo sign-in creates an ordinary Payload session for the seeded administrator on loopback development only. Use manual sign-in to review other roles.

### 9 December 2026 — Full-site visual preview

Use one bundled site fixture across routes for the explicitly enabled Vercel Preview environment. Staff editing and publication rehearsals use the isolated local database. The opening landscape and portrait load first on the cinematic route. Request later photos as the visitor approaches each scene and retain static image fallbacks.

### Hosted test Studio

The explicitly configured Vercel test hostname can issue a scoped editor session. The same Studio and Payload draft and release validation run for test visitors. Their release permission applies only to configured test-mode website publishing over the test domain. Disable the test origin and redeploy to restore staff sign-in before a public launch.

### Admin Dashboard

Use the existing Payload dashboard route, navigation and website editor rather than creating a second admin. Count real draft changes, pending media and readable intake queues. Present website activity from existing releases and audit records. Leave scheduled events, unread notifications and analytics outside the dashboard until those data sources exist.

### Website traffic

Record first-party counts in the site's Postgres database. Persist only the reporting day, published path, source category and counters. A timestamp in tab session storage distinguishes a visit from another page view. Browser privacy signals suppress collection. Local and hosted test sites are enabled. Enable another CMS environment explicitly with `AASHRAYALAYA_ANALYTICS=1` after the launch privacy review. The reporting timezone is Asia/Kolkata.

### Page visibility

Save visibility with the page draft and carry it into the immutable release. Omit the field for visible pages in snapshots so older releases remain readable and restorable. Public rendering removes hidden pages and their links, and release review labels visibility changes. Keep private previews available, preserve child pages' independent visibility, and reject hiding the homepage.

### Landing site

Use the shared Website header links for the homepage Explore menu and interior navigation. Keep Explore as a flat list. Use page visibility and existing homepage action controls for the landing-only release so the rest of the site can be restored in Studio.

### Hosted test submissions and giving

Enable the workflows only when `AASHRAYALAYA_TEST_WORKFLOWS=1` on the configured Vercel test host. Accept allowlisted fictional admission and appointment details. Mark hosted cases at creation so the test editor can read only these two queues' hosted examples. Keep the notification outbox local. Use the existing donation simulator and display the test acknowledgement on the Donate page.
