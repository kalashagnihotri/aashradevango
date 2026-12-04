# Technical architecture and technology decisions

**Recommendation, not yet owner-approved.** No runtime or versions have been installed by this planning task. Confirm the actual repo state and compatible stable releases in M1; pin exact versions with one lockfile. Choose stable maintained packages, avoid experimental/canary features, use the runtime version supported by both Next and Payload (active Node LTS at implementation). Do not assume an empty repo.

## Decision ADR-01 — Integrated CMS instead of building a CMS from zero

| Option | Strengths | Drawbacks | Decision |
|---|---|---|---|
| Next.js + Payload CMS + PostgreSQL | One TypeScript/React codebase; editable blocks, admin, collections, access control, drafts, versions, preview, custom views; relational data for intake/payment | Must confirm exact compatibility and hosting; configure security explicitly; custom atomic release/gate logic still required | **Recommended** |
| Next.js + separate custom admin + database/auth layer | Total control and flexible UI | Rebuild roles, media, version history, editor, preview, migration tooling; more code and Codex context | Fallback only if CMS spike fails |
| Next.js + separate hosted headless CMS | Managed editing and scalable delivery | Separate system for private workflows/financial records, possible per-seat/API costs and data residency constraints | Consider if owner prioritizes managed service |
| Astro/static marketing + independent backend | Excellent static content delivery | More integration surfaces and preview/content sharing complexity for configurable CMS | Not preferred for this combined product |

Use Payload native admin to cover standard editing; customize focused workspace/preview and request queues rather than duplicating the entire CMS. PostgreSQL is source of record; Payload adapter manages its schema and migrations; domain tables/constraints may use supported migrations/transactions. No separate overlapping ORM for the same tables unless a documented need. No microservices, Kubernetes, Redis or dedicated search service at launch unless measured operational needs warrant them.

## Proposed stack

| Layer | Choice / constraints |
|---|---|
| Public app | Next.js App Router, React, TypeScript strict, server-rendered semantic HTML; server components default, client islands for forms, menu, gallery and animation. |
| Styling | CSS variables from validated theme plus CSS modules/utility classes as appropriate; Tailwind optional where it helps admin/custom components; public components custom. One consistent styling strategy, no duplicate kits. |
| Admin | Payload CMS native admin/auth/collections; custom React components/views for preview, theme and queues; shadcn selectively if compatible and useful. Accessible functional controls. |
| Schema validation | Shared typed schemas (e.g. Zod or equivalent approved library) for boundary validation; Payload validation/hooks for persisted fields; one source for constraints, generated types where supported. |
| DB | PostgreSQL, migration-controlled; transactional updates, unique constraints and indexes; UTC timestamps, display Asia/Kolkata; amounts in integer paise. |
| Assets | Durable S3-compatible object storage or approved managed alternative, separate private/public storage, CDN/versioned URLs for public assets; image transformation pipeline and responsive variants. Local development may use mock/local storage only. |
| Animation | CSS for basic state; GSAP + ScrollTrigger + @gsap/react for selected narratives; Three.js dynamically loaded only in approved island. No Lenis, R3F or custom shader dependency until justified. |
| Forms and integrations | Server route handlers and domain services, outbox/job runner, approved transactional email provider; payment adapter candidate Razorpay, hosted checkout and webhooks. No actual provider signup/config in initial milestone. |
| Auth | Invite-only staff auth and audited role mappings. Prefer vetted MFA-capable IdP/OIDC integration or verified MFA extension compatible with CMS; no hand-rolled password/OTP scheme. Native auth if secure and MFA solution proven. |
| Tests | Typecheck/lint, unit tests (Vitest or equivalent), integration tests with isolated PostgreSQL, Playwright E2E + screenshots, axe accessibility, Lighthouse/profile. Reuse existing tools if repo already configured. |
| Hosting | Managed Node-compatible hosting + PostgreSQL + object storage; choose after pricing, region, contract and backup review. Node/Docker single-instance option for predictable cost; no assumptions about free tier suitability. |

## System overview

```text
Public browser                         Staff browser
  │ HTTPS, published routes               │ HTTPS, authenticated /admin
  ▼                                        ▼
┌───────────────────────────────────────────────────────────────────┐
│ Next.js app                                                     │
│  Public renderer (server-first)   Admin / Payload CMS            │
│  Published release + tokens       Drafts / editor / preview      │
│  Client islands only as needed    Scoped queues / approvals      │
│          │                             │                        │
│  Public request/payment endpoints ─── Domain services            │
│      Validation, rate limit, auth, operational gates, audit       │
└──────────┬──────────────────────────┬─────────────────────────────┘
           │ transaction             │ outbox/worker (bounded retries)
           ▼                         ▼
       PostgreSQL                Approved email / payment provider
       content/releases           raw-signed webhook -> verification
       private workflows          provider status -> reconciliation
       event log/outbox
           │
           ├─ approved public assets -> object storage/CDN
           └─ private assets -> restricted object storage / signed access
```

Separation of public content, private data and finance at data/API/auth layers. Public components do not import admin/DB/secret code. Payload Local API defaults to access override: use explicit `overrideAccess: false` and real user context for user operations. System jobs may use narrow privileged service wrappers with explicit purpose, validation and audit. Public read service resolves sanitized published release, never generic collection queries returning private fields/drafts. Reject any API request attempting to mutate status, role, amount, gate or other server-only fields.

## ADR-02 — Configuration-driven renderer with immutable releases

Public page rendering uses a stable discriminated block registry. Each route resolves current `SiteRelease` by ID, page block sequence and semantic token config. The release contains immutable approved content snapshots or immutable version references, not uncontrolled live relations. Resolve all public data within a consistent release; no partially updated global colors/navigation. A published release is not allowed to expose withdrawn assets; withdrawal is an independent denylist/unpublish/revocation workflow and invalidates caches. A `site_state` pointer is changed atomically in PostgreSQL. Payload versions/drafts assist editor workflows; a small explicit release transaction handles cross-collection coherence. Rollback points to a validated compatible release and logs event. Separate operational gate records are always current, not versioned with the content rollback. See 09 and 12.

Server cache by release ID/route, with tagged revalidation after publish. Public information pages can use cache/CDN; private pages, preview, admin, payment result and operational gate checks are no-store/explicitly fresh. For cached public pages that show CTAs, revalidate on gate change; endpoints independently deny disabled features. Prefer neutral CTA to information route when status cache uncertainty exists. Do not cache user-specific or draft content in shared cache. Use a single deployment instance initially or documented shared cache strategy; test publish propagation. SEO generated from release, sitemap includes only approved public routes. No runtime client-side fetching for initial page body unless required.

## ADR-03 — Feature activation separate from visual editing

Every feature mode evaluated on server, fail closed if missing/expired/unreadable; staging test distinct from live. Finance approval contains evidence and policy version, actor, timestamps; two distinct approvers for live activation/refund thresholds where feasible (small team appoint named reviewers). Publisher can update safe copy but cannot change legal or operational policy. Turning feature off stops new submissions/orders; staff can process existing requests/refunds/webhooks legitimately. Feature flag changes audited, cache invalidated, never rolled back with website appearance.

## Proposed repository structure (planning, not scaffold)

```text
AGENTS.md
README.md                       # later repo README may merge planning index
.agents/skills/                 # preserve existing installation
assets/brand/approved-logo-reference.webp
  docs/                         # this planning pack
  src/
    app/
      (site)/                    # public routes, shared public layout
      (payload)/                 # Payload admin/API routing per supported setup
      api/v1/                    # explicit public form/donation/health endpoints
    cms/
      collections/ globals/ blocks/ access/ hooks/ migrations/ payload.config.ts (placement per supported setup)
    domain/
      content/ releases/ gates/ admissions/ visits/ volunteers/ enquiries/ donations/ notifications/
    ui/
      site/ blocks/ primitives/ admin/
    lib/
      auth/ validation/ db/ storage/ integrations/ observability/
    motion/                       # isolated client hooks and scene modules
    styles/                       # scoped tokens and styles
  tests/
    unit/ integration/ e2e/ fixtures/ visual-baselines/
  public/                         # versioned safe static assets only
  scripts/                        # approved seed/migrate/reconciliation/maintenance commands
  .env.example                    # variable names only, never real secrets
```

Actual Payload file placement/routing must follow compatible docs; names above are illustrative boundaries. Do not restructure existing repository without approval. Use server-only modules/import guards for private domains. One package manager lockfile; no generated build output or credential files committed. Git small commits at milestones, inspect diffs and avoid unrelated rewrites. Dependency review, license inventory and pinned versions before release.

## API/integration design

Public forms and payments use explicit server routes in 12; do not expose generic write endpoints to anonymous users. Admin uses scoped CMS/authorized domain actions. Jobs use durable PostgreSQL outbox: transaction writes record/event/job, worker claims with lease, bounded retries/backoff, deduplication and dead-letter visibility. No sending email synchronously inside a DB transaction or exposing full PII in jobs. For managed serverless hosting, use durable scheduled worker/queue compatible with provider; no in-memory jobs after response. Use one transactional email provider (approved sender/domain SPF/DKIM/DMARC), notification preferences and redacted logs. Design provider adapters only for actual integration boundaries, not blanket abstraction.

## Environment and deployment strategy

- **Local:** fake seed data/placeholder contact labels, local PostgreSQL/container or isolated dev DB, file storage/mock email/payment test mode. No production API keys.
- **Staging:** authenticated/robots noindex plus actual access control, separate DB/bucket/keys/provider test environment, synthetic data, verify migrations/preview/release and webhook integration. No copying production PII without approved anonymization.
- **Production:** verified domain HTTPS, managed database/backups, private network/least-privilege credentials where available, durable asset storage, restricted admin, monitored jobs/error rates. Legal data/vendor review and regional hosting choice. Payment sandbox and live never share keys/ledger.

Candidate hosting: managed Next-compatible platform vs managed Node container/VM with managed Postgres and object storage. Compare monthly compute, DB, storage/egress, email, payment fees, backup, monitoring, domains, editor seats, region/processor terms and staff maintenance. Owner budget pending. No prices asserted without current vendor quotes. A low-cost self-hosted instance requires patching, monitoring, restore drills and on-call owner; never trade away security for “free”. Validate preview/WebSocket if needed, job scheduling, webhook raw body, disk persistence and cache behavior in deployment target.

## M1 compatibility spike (approved before dependencies)

1. Inspect repo, current AGENTS and installed skill metadata, package/lockfile, Node/package manager, git state. Report exact available skills and relevant changes from upstream. Do not read all skill bodies.
2. Verify current official Next/Payload compatibility, Node LTS and PostgreSQL adapter; choose exact versions/hosting assumptions. Confirm Payload can run single app, auth integration supports MFA, Postgres migrations, draft preview, object storage and custom blocks. Identify any blockers before scaffolding. If not compatible, present focused alternatives with tradeoffs.
3. Once owner approves M1 scaffold, create minimal local app + sample CMS block with fake copy, role and DB migration. Prove public published vs draft distinction and access denial. No real payment, deployment, resident data or full design implementation in this slice.
4. Record ADRs, actual versions and commands in `18-STATUS.md`; keep future tasks scoped. No reliance on installed skill instructions for production security without verifying relevant vendor docs.
