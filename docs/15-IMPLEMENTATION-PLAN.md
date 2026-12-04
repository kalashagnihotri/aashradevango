# Implementation roadmap and acceptance gates

**Planning baseline only.** The owner must approve G0 and a named milestone before Codex changes application code. This roadmap is dependency-ordered, not a calendar or promise of duration. Build small end-to-end slices, keep git diffs focused, and use fake data only until launch gates. No silent architecture substitutions. At every milestone close, update 18 and record decision changes in 00.

## Milestones

| ID | Work | Depends on | Acceptance gate |
|---|---|---|---|
| M1 | Repository inspection, compatible stack spike and minimal published/draft prototype | G0 owner approval | G1 |
| M2 | Brand asset refinement, two genuinely different static homepage concepts, responsive selection | G1 | G2 |
| M3 | CMS, configuration registry, rendering, preview and safe publication | G1, G2 | G3 |
| M4 | Remaining public routes and content/SEO, responsive static design | G3 | G3 extension |
| M5 | Intake and admin operations | G3, M4 relevant routes | G4 |
| M6 | GSAP and optional Three.js prototype, integration and polish | G2, G3, M4 | G5 |
| M7 | Donation adapter and sandbox workflows | G3, G4 shared auth/jobs; no legal readiness assumed | G4 extension (finance sandbox) |
| M8 | Release hardening, staging and operational readiness rehearsal | M4–M7 as scoped | G6 evidence |
| M9 | Approved production deployment and individual feature activation | G6 sign-off and per-feature legal/operational gates | G6 final |

M5 and M6 can be independent once shared renderer contracts stable; do not parallelize changes to shared core without coordination. M7 sandbox can be scheduled later if owner prioritizes information site. A motion or payment feature can be deferred without compromising first informational launch; keep feature off. Production deployment is never implicit in local milestone approval.

## M1 — Technical compatibility and foundation

- **M1.1 (read-only):** Check project root, git status, existing code/lockfile, AGENTS and installed skill metadata (no full skill reads), Node/package manager/runtime, DB access options. Confirm stable Next.js/Payload/Postgres compatibility from current official docs; report exact candidate version set, commands, license/hosting implications, likely modifications, open choices. Do not scaffold or install. Ask owner to approve M1.2.
- **M1.2:** Minimal local scaffold or integrate with existing approved code; exact pinned versions and lockfile, environment example without secrets, local database/migration, lint/typecheck/test commands, development README. No real services or deployment.
- **M1.3:** Minimal CMS block, sample fictional content and admin roles; demonstrate one public published page and private draft/preview, role denial, `overrideAccess: false` for user operations. Verify local build and clean restart/migration. Record actual constraints and architecture deviations. Do not build full site here.
- **G1:** Owner reviews smoke evidence and compatibility. If Payload's version/preview/permissions cannot meet requirements without major hacks, stop and compare alternatives in 11, do not maintain two CMS frameworks.

## M2 — Design before complexity

- **M2.1:** Convert selected logo into usable lockups from reference after owner authorizes refinement. Check exact name, small-size readability, contrast, transparent backgrounds, rights. Request real site/contact photos or use clearly labeled concept placeholders. Use asset inventory/prompts in 08.
- **M2.2:** Build two static homepage concept previews in isolated local routes or branch (no need to implement both fully). One human-first editorial threshold; one alternate composition from 05, genuinely distinct hierarchy and layout. Use same factual copy and mobile/desktop widths; no 3D dependency, fake facts, auto motion, external assets scraped without rights. Compare actual screenshots, not only descriptions.
- **M2.3:** Select one, implement reusable typography/tokens/controls/header/footer, refine mobile 320–430, tablet, desktop and accessible interactions. Confirm content density and long wordmark fit. Discard alternate concept safely after review; retain design evidence.
- **G2:** Owner approves exact screenshots, visual direction, logo treatment, color/font system and basic navigation. Do not infer approval from an automated screenshot score. See 03/05/14. Do not postpone mobile design until later.

## M3 — CMS and renderer vertical slice

- **M3.1:** Implement schema and registry for initial blocks, semantic tokens, media and page definitions, role/access boundaries; migration/seed with safe fictional and proposed content. Define editor field metadata, validation and stable IDs. No arbitrary CSS/JS/HTML.
- **M3.2:** Build shared public renderer and authenticated preview; publish sanitized immutable release/snapshot, atomic pointer switch, validation and cache invalidation, previous release rollback. Separate gate store, default closed. Public never queries drafts/private collections or private asset links. Implement responsive settings and approved section variants.
- **M3.3:** Admin editor usability: drafts, changes, ordering, visibility, global theme, page overrides, media focal point/alt/provenance, breakpoint previews, confirmation and audit. Use native Payload functionality where sufficient; custom UI only for the gaps. Guard concurrent edits and stale releases.
- **G3:** Test one page end-to-end: edit text/asset/color/size/order, see authenticated preview while public old state unchanged; reject invalid color/unsafe link; publish and see new public state; rollback and retain gates. Role and no-cache tests, migration + release audit. Include actual admin screenshots.

## M4 — Complete public site and content

- **M4.1:** Implement all routes and navigation from 04/06, using approved registry components. Header, footer, admission/contact/participation actions respect feature modes; unavailable sections explain status or are hidden intentionally. Meaningful 404/error/empty states.
- **M4.2:** CMS-editable copy, services, eligibility settings, contact/FAQ/gallery/stories, transparency and policies. Fill only verified or explicitly labeled intended/planned facts. Use synthetic media locally; do not publish until rights, approvals and metadata complete.
- **M4.3:** Responsive polish, keyboard flows, route metadata, sitemap, canonical, redirects and safe analytics hooks. Check every route, long content, missing media, narrow screens and disabled feature paths.
- **Acceptance:** No user-visible hardcoded editable copy (technical/system validation messages can be code-owned); no broken links, no fake contact info, no unverified claims, no operational feature accidentally enabled. Baseline static visual/accessibility/performance review.

## M5 — Public intake and operations

- **M5.1:** Shared server-only intake domain: validation, permission, feature policy, anti-abuse, idempotency, status transitions, audit, minimal data, outbox and private storage. Staff invitations, MFA policy, least privilege. No clinical/resident records.
- **M5.2:** Contact, interest/admissions, visits and volunteer forms plus admin queues/detail/actions, confirmation/failure states, assignment, notes, consent/version metadata, notifications/retry. Requests are not approvals or confirmed booking. No automated rejection. Synthetic test data.
- **M5.3:** Permission-scoped export if approved, redaction, retention/right request operations, inbox filters, safe feature-mode changes. Test duplicate submissions, invalid states, abuse, unauthorized reads/writes, missing staff and email failure. Confirm notification messages contain minimal details and no sensitive attachments.
- **G4:** Demo each enabled workflow in local/staging test mode with successful and failed paths, gate closed server-side, role separation and explicit human decisions. Approve only test functionality; real data requires U08 and relevant policy/operational readiness.

## M6 — Motion and signature experience

- **M6.1:** Add design system motion presets, CSS interactions, GSAP section reveals, scroll choreography and cleanup. Keep native scrolling and static-first content. Avoid introducing animation libraries with duplicate responsibilities.
- **M6.2:** Optional H05 “The Shelter” proof of concept: low-complexity symbolic scene, still/2D fallback, progressive load, DPR/render budget, reduced motion, no new dependency on essential journeys. Compare still and animated variants. If visual benefit insufficient, defer or ship still rather than overbuild.
- **M6.3:** Inspect browser animation traces, scroll behavior, memory/cleanup across routes, mobile and actual device where available; use targeted review-animations/remove-animations at final motion checkpoint. Confirm no hidden navigation, reduced motion works and feature off requests no assets.
- **G5:** Owner approves actual visual and motion capture. Pass 07/14 budgets or document approved exception with evidence. A static fallback is a valid accepted design.

## M7 — Payments, sandbox only until separate authorization

- **M7.1:** Define provider adapter and monetary model, approved test credentials outside git, state machine, server-created order, verified webhook, immutable ledger and idempotency, outbox, reconciliation and admin roles. Verify current provider capability, supported recurring/refund policy and test mode. If vendor account unavailable, mock adapter test suite only.
- **M7.2:** One-time donation and recurring workflow UI, hosted checkout, pending/success/error screens based on verified server state, cancel/refund handling, receipt record and email, reporting. Receipts are not tax certificates unless approved compliance process supports that. Foreign-source contribution gate remains closed; domestic classification process requires legal review.
- **M7.3:** Sandbox E2E for replay, bad signature, wrong amount, duplicate order, out-of-order events, pending, failure, refund, recurring cancellation and reconciliation. Confirm gate closed on public/endpoint; no live credential or charge.
- **Acceptance:** Finance/security owner approves reconciliation and test evidence. Live payments remain disabled until U07/U08, verified legal policy and explicit production approval. Do not silently switch sandbox to live.

## M8 — Staging, security and release readiness

- **M8.1:** Confirm host budget/region, isolated staging and secrets, durable DB/object storage, migration rehearsal, preview security, email sender authentication, CI, health checks, monitoring/log redaction, backup and restore drill. See 17.
- **M8.2:** Regression, threat model/role/abuse tests, accessibility manual review, complete visual screenshots, performance budget report, no real submissions, test third-party scripts and dependencies. Fix blockers and re-test affected flows. Review legal documents and owner-supplied facts; validate no AI concept passed as reality.
- **M8.3:** Prepare public content release, privacy and contact workflow policies, operations training, runbooks, documented emergency disable, retention and incident response. Check each feature approval record; default closed. Verify published content/rollback and backup recovery independently.
- **G6:** Owner/authorized reviewers accept documented staging evidence. No critical/high unresolved security issue, no unverified claims, no inaccessible key path, no live money/data without policy approvals. Record deferred noncritical issues and owners. This is release authorization only when explicitly stated by owner.

## M9 — Launch and staged activation

- Approved production environment, deployment and verified informational content. Run smoke checks; check public metadata/robots, private admin and closed gates. Notify owner of actual release URL only after authorization and successful deployment.
- Enable contact, interest/admissions, visits, volunteer and domestic donations individually, using 00/13/17 evidence and authorized operations settings. Perform smoke test for each, then monitor; foreign-source contributions stay disabled absent separate compliant implementation.
- If failure, disable affected operation immediately and/or rollback code or content with migration strategy. Never use content rollback to change gates. Keep incident evidence and owner decision.

## Requirements-to-evidence traceability

| Requirement | Spec | First demonstrated / final evidence |
|---|---|---|
| C01–C04 charity, location, honest mission and human care | 00, 01, 06 | M4 content review; G6 verified facts |
| C05 public journeys | 04, 06, 10 | M4 route states, M5 synthetic E2E, M7 sandbox |
| C06 English only | 04, 06 | M4 navigation/metadata review |
| C07 eligibility configurable, human decisions | 09, 10, 12 | M5 policy/edit and transition tests |
| C08 donation gated | 10, 12, 13 | M7 sandbox and disabled endpoints; M9 legal gates |
| C09 configurable site/admin scope | 09, 11, 12 | M3 edit-preview-publish-rollback; M5 queues |
| C10 originality, responsiveness, motion and inclusivity | 03, 05, 07, 14 | G2 screenshots, G5 prototype and performance, G6 a11y |
| C11 preserve working logo | 03, 08 | M2 owner review |
| C12 efficient Codex | AGENTS, 16, 18 | Small scope/diffs/tests and checkpoint per milestone |

Definition of done per task: acceptance evidence, correct scope, reviewed diffs, targeted tests and actual results, no known blocker hidden, checkpoint updated, owner approval where specified. Work not verified is explicitly marked unverified. No estimated token quota or guaranteed completion time is implied.
