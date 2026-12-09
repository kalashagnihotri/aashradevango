# AASHRAYALAYA SEVA FOUNDATION

Independent development project for Aashrayalaya Seva Foundation. The approved Cinematic V2 homepage uses the original eight chapters, colour palette, photography and typography. It runs alongside the existing Payload CMS, staff sign-in, content releases, intake queues and loopback-only giving simulator.

## Run locally

On Linux, the project runner installs the pinned Node runtime locally if needed. It uses your installed npm. The bundled PostgreSQL 18.7 binaries are for this demo. The database and site listen on loopback.

```sh
./scripts/npm ci
./scripts/npm run setup
./scripts/npm run db
```

Keep that terminal open. In a second terminal from this folder:

```sh
./scripts/npm run seed
./scripts/npm run dev
```

- Website at [127.0.0.1:3001](http://127.0.0.1:3001/)
- Staff workspace at [127.0.0.1:3001/admin](http://127.0.0.1:3001/admin)
- Homepage Studio at [127.0.0.1:3001/admin/studio/cinematic](http://127.0.0.1:3001/admin/studio/cinematic)
- Page Studio at [127.0.0.1:3001/admin/studio/pages](http://127.0.0.1:3001/admin/studio/pages)
- Synthetic operations inbox at [127.0.0.1:3001/admin/operations/inbox](http://127.0.0.1:3001/admin/operations/inbox)
- Test giving at [127.0.0.1:3001/donate](http://127.0.0.1:3001/donate)

Sign in with `DEV_ADMIN_EMAIL` and the generated `DEV_ADMIN_PASSWORD` from your local `.env`. Open the file in your editor to copy the password. Setup creates it with restricted file permissions. The initial administrator and example staff are seeded from the terminal. Demo accounts for editing, publication, operations, finance and observation use the corresponding role name at `example.test` and the same generated demo password. Preserve your `.env` with its matching local database.

For the loopback development demo, set `AASHRAYALAYA_LOCAL_ADMIN_AUTO_LOGIN=1` in `.env` to open the workspace with the seeded administrator account. Use `/admin/login?manual=1` to choose a demo role. The hosted test domain opens the Studio as a shared editor when its Vercel environment provides `AASHRAYALAYA_TEST_STUDIO_ORIGIN` and `AASHRAYALAYA_TEST_STUDIO_PASSWORD`. Use `/admin/login?manual=1` in a fresh browser or after signing out to use a staff account. Clear the test origin setting and redeploy before using the project as a public launch.

The staff dashboard has links to content, publication, intake availability and finance. Use an operations account for individual cases, assignment and results. An administrator or publisher can release and restore website revisions. The giving policy controls only the local simulator. The donor flow accepts a predefined fictional identity and never prompts for payment credentials.

## Work on the homepage

Edit templates in `cinematic-homepage/src/`, chapter copy and timing in `cinematic-homepage/config/site.json`, and photo slots in `cinematic-homepage/config/photos.json`. The five images are bundled locally. The captions identify the photography as illustrative.

```sh
npm run cinematic:sync
npm run cinematic:test
CHROMIUM_PATH=/usr/bin/chromium npm run qa:cinematic
```

Development and production builds regenerate the homepage automatically. To apply edits while Next.js is running, run `npm run cinematic:sync` and refresh. For a standalone homepage preview without PostgreSQL, run `PORT=3002 npm --prefix cinematic-homepage run dev`.

The cinematic source supplies the defaults for the approved homepage composition. Use Homepage Studio to edit chapter copy, photo placement, visible cards, screen-specific crops and headline sizes, timing and reel handoff. The private canvas runs the same website renderer as the published homepage. Saved drafts go through the publication review in the staff workspace. See the [Studio checkpoint](docs/22-STUDIO-IMPLEMENTATION.md) for the workflow and [Cinematic integration](CINEMATIC-MIGRATION.md) for the source layout.

## Verification and maintenance

```sh
./scripts/npm run typecheck
./scripts/npm run lint
./scripts/npm test
./scripts/npm run build
./scripts/npm run start
```

Stop the dev server before using `start` on the same port. With the site and database running, `./scripts/npm run qa` runs the Chromium checks, using Google Chrome at `/usr/bin/google-chrome`. It writes screenshots under `docs/screenshots/` and logs under `.local/qa/`. Automated tests use synthetic fixture records and isolated databases where needed.

Use `./scripts/npm run qa:interiors` against the seeded local demo to check the 27 public interior routes at desktop, tablet and phone sizes. Set `INTERIOR_CAPTURE_DIR` to save examples from the four page layouts.

For a fresh external local PostgreSQL database, set the loopback connection in `.env`, run `./scripts/npm run migrate`, then `./scripts/npm run seed`. The default bundled development workflow uses Payload schema push. An initial migration is versioned under `src/migrations/` and verified on an empty database. Seed also initializes the local giving ledger. Do not run a fresh migration against an existing schema-push database. For an earlier local demo seeded before the new imagery, `./scripts/npm run assets:apply` updates the legacy illustration slots while preserving custom media and unpublished content.

For a previous local demo with the original storyboard, run the seed to update the local schema and then `./scripts/npm run design:apply`. The updater checks the original seeded page revisions and preserves existing staff edits. Fresh demos include the updated storyboard when seeded.

The web-ready asset copies and manifest are tracked. The original `aashrayalaya-assets/` source pack stays in your workspace. See [asset manifest](docs/19-ASSET-MANIFEST.md), [status](docs/18-STATUS.md) and [implementation report](docs/20-IMPLEMENTATION-REPORT.md).

### Document index (read on demand)

| File | Purpose / when to read |
|---|---|
| [AGENTS.md](AGENTS.md) | Short always-on working policy and task routing |
| [00-DECISIONS](docs/00-DECISIONS.md) | Confirmed scope, recommendations, unresolved decisions, launch gates |
| [01-PROJECT-BRIEF](docs/01-PROJECT-BRIEF.md) | Product goals, audience, service scope, success criteria |
| [02-RESEARCH](docs/02-RESEARCH.md) | Evidence ledger, skill findings, reference analysis and URLs; read only for design research or unresolved design choices |
| [03-BRAND-DESIGN-SYSTEM](docs/03-BRAND-DESIGN-SYSTEM.md) | Identity, design tokens, public/admin components and responsive rules |
| [04-SITEMAP-UX](docs/04-SITEMAP-UX.md) | Site navigation, routes, journeys, feature gating |
| [05-HOMEPAGE-BLUEPRINT](docs/05-HOMEPAGE-BLUEPRINT.md) | Homepage composition, responsive wireframe, section requirements |
| [06-PAGE-SPECS-CONTENT](docs/06-PAGE-SPECS-CONTENT.md) | Every public page, initial copy, editorial states |
| [07-MOTION-THREEJS](docs/07-MOTION-THREEJS.md) | Animation choreography, 3D brief, performance/fallback rules |
| [08-ASSET-PRODUCTION](docs/08-ASSET-PRODUCTION.md) | Asset inventory, image prompts, metadata, consent and workflow |
| [09-CMS-ADMIN](docs/09-CMS-ADMIN.md) | Admin IA, editor workflows, design configuration, publish and rollback |
| [10-FORMS-DONATIONS](docs/10-FORMS-DONATIONS.md) | Admissions, visits, volunteer, contact and donation workflows |
| [11-ARCHITECTURE](docs/11-ARCHITECTURE.md) | Recommended stack and architecture decisions, deployment options |
| [12-DATA-API](docs/12-DATA-API.md) | Logical entities, validation, permissions boundaries, endpoints |
| [13-SECURITY-COMPLIANCE](docs/13-SECURITY-COMPLIANCE.md) | Privacy, application security, financial/legal gates |
| [14-QUALITY-SEO-PERFORMANCE](docs/14-QUALITY-SEO-PERFORMANCE.md) | Accessibility, budgets, SEO, browser test matrix and release quality |
| [15-IMPLEMENTATION-PLAN](docs/15-IMPLEMENTATION-PLAN.md) | Dependency-ordered tasks, evidence and acceptance criteria |
| [16-CODEX-WORKFLOW](docs/16-CODEX-WORKFLOW.md) | First prompt, scoped handoffs, skill routing, token management |
| [17-LAUNCH-OPERATIONS](docs/17-LAUNCH-OPERATIONS.md) | Content verification, launch checklist, backups, maintenance |
| [18-STATUS](docs/18-STATUS.md) | Small living checkpoint maintained by Codex after each accepted task |
| [21-ADMIN-DESIGN-SPECIFICATION](docs/21-ADMIN-DESIGN-SPECIFICATION.md) | Studio design and acceptance scenarios |
| [22-STUDIO-IMPLEMENTATION](docs/22-STUDIO-IMPLEMENTATION.md) | Studio architecture, workflows, verification and remaining scope |
| [23-STUDIO-SPEC-AUDIT](docs/23-STUDIO-SPEC-AUDIT.md) | Studio specification audit and deferred admin tasks |
| [24-PRODUCTION-READINESS](docs/24-PRODUCTION-READINESS.md) | Whole-site audit, launch priorities, task owners and acceptance criteria |

### Design thesis

**A place to belong.** A calm, image-led editorial experience about people, place and dignity, not a luxury property site. A unique contour/threshold motif ties layouts together. The landing page moves through a sequence of photographs and type. Admissions and contact remain easy to find. Admin functionality is calm and conventional, not animated for its own sake.

### Working technical recommendation

Next.js App Router + TypeScript + Payload CMS + PostgreSQL, with custom public UI and targeted admin customization, object storage for media, server-rendered content, GSAP for existing editorial components and native scroll-driven photography for Cinematic V2. See the alternatives and compatibility gate in [11-ARCHITECTURE](docs/11-ARCHITECTURE.md). No dependency version or hosting vendor has been approved. No production keys, database, legal approvals, or operating facility claims are present in this package.
