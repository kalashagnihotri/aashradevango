# Local implementation report

The website runs at [127.0.0.1:3000](http://127.0.0.1:3000/) and the staff workspace at [127.0.0.1:3000/admin](http://127.0.0.1:3000/admin). The [README](../README.md) covers setup, the generated staff password and restart commands.

| Milestone | Local deliverable |
|---|---|
| M1 | Pinned Node, Next.js and Payload. PostgreSQL 18.7 on loopback, first migration, seed and a checked-in lockfile. |
| M2 | Editorial portrait opening, transparent foundation lockup, local font files and responsive image variants. Compared the landscape and portrait compositions in Chromium at 390 and 1440 pixels. |
| M3 | Payload pages, constrained theme tokens, uploads, draft and responsive preview, immutable releases, rollback and audit history. Published pages use the active release. |
| M4 | 28 seeded routes covering information, care, life, participation, transparency and policies. The gallery identifies concept artwork. Stories and events can be populated through CMS pages and sections. |
| M5 | Five synthetic forms create private staff cases. Operations accounts can assign cases, review status, confirm visits, add sample notes and review the simulated notification outbox. |
| M6 | The Shelter uses an on-demand Three.js scene with GSAP ScrollTrigger and native scroll. The supplied poster supports mobile, reduced motion and WebGL fallback. |
| M7 | The local INR adapter supports domestic one-time and monthly examples, signed payment events, capture and decline, private acknowledgement, refunds, cancellation, reconciliation and finance export. |
| M8 | Automated build, type, lint, database and browser verification. Review record below. |
| M9 | Loopback demo, setup guide, environment example, migration and evidence. Owner visual sign-off and production approval remain open. |

## Decisions and remaining release work

- The homepage uses the portrait composition because it keeps the purpose and admission link close to the subject. The landscape study preserves the setting with a later view of the primary pathways.
- The delivered assets use the supplied concept pack, including provisional approved-reference lockups. The mobile hero has an additional compact export from the supplied master. The concept artwork needs owner approval for publication. Verified resident, facility and location photographs and disclosures remain outstanding.
- The local payment adapter and notification outbox simulate provider behaviour. External gateway test credentials, hosted checkout, live settlement reconciliation and actual email delivery remain unverified. Giving policy, feature gates, roles and payment simulation are independent of website releases.
- The local media store is exercised with Payload. S3-compatible configuration is available for a separately approved storage environment. A production bucket, backups and restore procedure remain to be verified.
- Before production, the foundation must validate legal and contact information, services, eligibility, consent, retention, financial terms, infrastructure and MFA. No claim of WCAG conformance or real-user Core Web Vitals follows from the browser scans.
- Editor previews reflect unsaved page copy, sections and styles. A newly selected library upload resolves in preview after the working copy is saved. Native admin list and edit interfaces come from Payload.

## Verification results

- TypeScript, ESLint and the optimized Next.js build passed. The database suite passed 18 checks, including the first migration, concurrent intake retries, transaction rollback, private permissions, CMS publish and restore, payment replay, refund limits and recurring cancellation.
- Chromium passed 98 checks through the optimized build. It exercised all public pages, internal navigation, the keyboard skip link and disclosure, one successful synthetic admission with staff access, one successful test gift and private receipt, editor-only live preview, authorized finance export and WebGL with a still fallback. The automated axe scans found zero violations on the tested home, admissions, giving, staff login and staff dashboard views. Native admin record views and assistive technologies still require broader manual assessment.
- The final cold mobile lab comparison used Chrome 157, a 390 × 844 viewport, device pixel ratio 2, 4× CPU slowdown, 100 ms latency and 200,000 bytes/s download. Across three runs, median LCP was 2.27 seconds and observed CLS was 0.016. The initial measured transfer was 483 KiB including 151 KiB of JavaScript, 92 KiB of fonts and the 68 KiB portrait. Field data, INP and real-device animation profiling are pending.
- The package audit reports five moderate entries in the Payload PostgreSQL migration tooling dependency chain, with zero high or critical entries. Review the migration tooling update before any release.

See [screenshots and browser results](screenshots/README.md).

## Storyboard implementation · 4 December 2026

Reviewed the complete planning set against the running application. Documents 00–04 establish the editorial identity, audience, truthful care claims and visitor journeys. Documents 05–08 specify the chapters, motion and illustration roles. Documents 09–13 govern configuration, workflows, privacy and payment gates. Documents 14–17 give the review matrix and operational evidence that remain necessary before any launch. The checkpoint and asset manifest were reconciled with the implementation.

| Blueprint | Implemented design |
|---|---|
| H01–H02 | Threshold portrait, revised fluid type, two contour strokes, visible mission and direct pathways. The admission action uses the current server-side mode. |
| H03–H04 | Human-connection photograph with one viewport-triggered GSAP reveal, followed by the care index and separately labelled concept image. |
| H05 | Layered hills, leaf and warm doorway in a three-beat Three.js timeline. ScrollTrigger seeks through the scene while scrolling remains native. The copy, still image and route links remain available independently. |
| H06–H08 | Offset gallery, ordered admissions guide and a separate participation section. The gallery receives one grouped reveal. |
| H09–H12 | Updates can appear after verified entries are published. The demo uses no invented news. Foundation information, a closing invitation and responsive footer complete the current sequence. |

The revised design uses secondary compositions on Care, Daily Living, Life, Support and Get Involved. Nested routes have breadcrumbs and published pages have canonical metadata. Editors can choose an approved hero layout, set image crops and focal points, add editorial gallery images, rearrange sections and footer groups, and choose bounded motion presets. Gallery library images participate in the existing media approval and withdrawal checks. Private previews show page design with submissions and checkout paused.

The optimized build, type check, lint and 18 automated tests passed, including a fresh PostgreSQL migration and release rollback. Chromium passed 100 checks across all 28 routes and seven representative widths. The checks covered storyboard order, keyboard navigation, persisted motion preference, reduced motion, missing WebGL, no JavaScript, authenticated preview, and synthetic admission and giving. The tested axe views had zero violations.

The final cold mobile samples showed median LCP of 2.27 seconds, CLS of 0.011 and 466 KiB transferred. Initial JavaScript was 153 KiB, fonts were 92 KiB and the portrait was 68 KiB. These are measurements at the previously documented local throttle settings. Owner visual sign-off, real-device profiling, assistive technology reviews and field metrics remain pending. [New browser evidence](screenshots/README.md#storyboard-and-motion-implementation)

Firefox 159 and WebKit 27.2 passed reduced-motion home and admissions smoke checks at 390 and 1440 pixels. A Chromium desktop software WebGL profile measured 183 KiB of additional compressed JavaScript by the first Shelter frame. Across ten homepage-to-care navigation cycles, the scene rendered on scroll, made zero draw calls during the measured idle windows and added zero canvases to the Care page. [Cross-engine results](screenshots/design-engine-smoke.json) · [Shelter profile](screenshots/design-shelter-profile.json)
