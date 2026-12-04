# Data model, APIs and state contracts

**Logical implementation contract**, not SQL migration or code. Use supported Payload schemas/adapter plus explicit constraints and transactions. Validate exact schema with stack spike. All IDs opaque UUID/ULID or adapter equivalent; public references random and non-enumerable. `createdAt`, `updatedAt` UTC; domain event times UTC and display IST. Stable slugs unique (case-normalized), protected reserved routes. Use referential integrity; soft archive where required, actual deletion/anonymization per retention policy (not indefinite soft-delete). All money in integer INR paise. Avoid copying actual personal data into content fixtures.

## Content and configuration entities

| Entity | Key fields / relations | Integrity / access |
|---|---|---|
| `StaffUser` | id, name, login identity, role(s), status, MFA/IdP ref, invitation/revocation metadata | Unique login; invite only; no public read; no passwords in app records except vetted auth store |
| `Page` / `PageVersion` | id, slug, pageType, title, summary, blocks[], SEO, theme ref/overrides, state, revision, author/reviewer | Unique normalized slug; versions; one H1, required blocks per page type |
| `Block` (embedded) | stable blockId, type, schemaVersion, enabled, variant, data, styleOverrides, motionPreset | Discriminated union; versioned, whitelist; id unique within site where required |
| `Theme` / `ThemeVersion` | primitives, semantic role map, typography/spacing/density/breakpoint presets, approved logo refs, motion default | Valid colors, contrast and ranges; no arbitrary CSS; editor draft, publisher release |
| `SiteSettings` | verified public name/address/contact, brand metadata, nav/footer, social links, SEO defaults, locale `en`, timezone | Contact factual review; missing values omitted; public sanitized snapshot |
| `MediaAsset` | storage key/version, type, MIME, dims/variants, alt, caption, focal x/y, provenance, credit, permission/approval, classification, withdrawnAt | Public approved assets only; private originals/consents separate; immutable object key; used-by index |
| `Service` | slug, category, label, summary/body, state planned/available/unavailable, limits, assets, evidence refs, reviewedAt | Evidence required for available, scope claims reviewed; editor private draft |
| `Article` / `FAQ` / `Opportunity` | stable id, slug/topic, content, dates, status, assets, reviewer | Approved publish only; expiry/withdrawal when needed |
| `Policy` / `PublicDocument` | type, version/effective date, text or safe file ref, approval/evidence, contact | Unique approved version; public redacted copy; active policies separate from visual rollback |
| `FormDefinition` / `FormVersion` | kind, predefined fields, labels/options, required/limits, notice version, mode eligibility | No arbitrary sensitive fields or executable conditions; immutable version for submitted records |
| `SiteRelease` | id, schema version, immutable sanitized snapshot or pinned version refs, approvedAt/by, checksum, priorId | Write once, public read via active pointer only; no private evidence fields |
| `SiteState` | activeReleaseId, revision, publication timestamp | Atomic pointer switch; compare revision; cache invalidation event |
| `OperationalPolicy` | feature, mode, environment, evidence reference, legal/policy versions, approvers, effective/expiry, revision | Separate from content release; default deny; dual approval for live payments; audit |
| `AssetWithdrawal` | assetId/version, reason code, effective time, actor, revocation actions | Independent denylist; old releases cannot serve withdrawn asset |

## Operational data entities

Use separate collections/tables for domain-specific requests, shared minimal fields/validation and service utilities. Do not create a generic JSON form dump accessible to all staff. Separate public content and private workflow tables/ACLs. Attach sensitive internal notes to appropriate restricted record; no clinical data beyond approved intake. `RequestBase`: id, opaque reference, formVersionId, noticeVersionId, submittedAt, status, assignedStaffId, source route, contact name/email/phone (only needed), consent/authority evidence, idempotency hash/key, retention category, closedAt, updatedAt/revision. Keep identity/contact fields off logs, public APIs, analytics. Encrypt transport/disk; consider field encryption for high-risk contact fields after threat review.

| Entity | Specific fields / relations | Key constraints/indexes |
|---|---|---|
| `AdmissionRequest` | modeAtSubmit, self/other, optional relationship/elder name, approved region/age band, short message, decision metadata, convertedFromId | Human decision only; unique reference + idempotency scope; index status/assigned/submittedAt |
| `VisitRequest` | preferredLocalDate/timeWindow, visitor count, approved accessibility note, confirmedStart/end UTC, state/history | Validate date in IST; no auto confirmation; conflict warning; future capacity transactional if automated |
| `VolunteerRequest` | role interests, availability, region, approved self-attestation, short experience | Eligibility/safeguard review; no ID attachments |
| `Enquiry` | category, message, contact, consent, escalation flag | Separate restricted safeguarding category if approved; rate limit |
| `CaseEvent` / `CaseNote` | request kind/id, actor, transition from/to, safe reason, note (restricted), time | Append-only events; state transitions authorized/transactional; notes restricted and retention-bound |
| `PrivacyRequest` | kind, verified requester linkage, status, scope, deadline, outcome, owner | Restricted; verify identity securely, no public lookup; legal retention exception tracking |
| `DonationIntent` | ref, environment, policy/notice, amountPaise, currency, purpose, frequency, donor info minimal, source declaration, provider order ID, status, idempotency key | Unique env+providerOrderId, env+idempotency key; immutable amount/currency; live only with gate |
| `Payment` | donation intent, provider payment ID, amountPaise, currency, status, capturedAt, provider metadata minimal | Unique env+providerPaymentId, matches order and amount; authoritative server verification |
| `Subscription` | provider mandate/subscription ID, donor ref, approved frequency/amount, consent, state, cancel date | Unique provider ID/environment; each charge distinct payment/intent record, no raw payment instrument |
| `Refund` | paymentId, amountPaise, provider refundId, state, reason, approvers, timestamps, idempotency key | Unique provider/idempotency, transaction prevents over-refund including pending |
| `PaymentEvent` | env, provider event ID, type, related provider IDs, verifiedAt, processing state, attempts, error code, minimal metadata | Unique env+eventId; dedupe; never trust unsigned event; out-of-order safe |
| `Receipt` | paymentId, receipt number, approved legal entity/tax wording snapshot, issuedAt, amount, status/amendment refs, storage key if generated | Unique env+receiptNo and one original per payment; immutable; restricted download; no automatic statutory certification |
| `Reconciliation` | period, env, provider settlement refs, captured/refund/fee/net amounts, difference, reviewedBy, status | Ledger-based; no manual fabrication of captured payment; exports audited |
| `AuditEvent` | actor/service, operation, entity kind/id, safe changed field list, result, correlationId, timestamp | Append-only, restricted, redacted, no PII/secret values in log; protect integrity |
| `OutboxJob` | job type, target ID/ref (no unnecessary PII), dedupKey, status, runAt, leaseUntil, attempts, error code | Unique dedupKey; atomic with domain record; retry/dead-letter; delete per policy |

## State integrity and indexing

- Store status and case event in same transaction. Allowed transitions defined by workflow 10, not arbitrary dropdown; compare revision to prevent lost updates. Unauthorized transition fails. Use unique constraints for provider IDs, submission idempotency, receipt and release pointers, not application-only checks.
- Index frequent work queues `(status, assignedStaffId, submittedAt)`, published slug/release IDs, relation IDs, payment reconciliation `(environment, status, capturedAt)`, outbox `(status, runAt)`. Search authorized fields only; no public full-text index over personal data. Add index by measured need. Pagination default 25/50, max 100, stable order and cursor/page, no unlimited exports.
- Money ledger: capture and refunds are separate immutable records; derived state and reconciliation totals never rewrite original. Use transaction and locks for concurrent refunds/capture/event processing. Keep test/live separation explicit even if DB physically separate; receipt counters separate. Never permit staff to create fake captured records.
- Content seed is local/staging synthetic and truthfully labeled; no fake residents, facility photos, approvals, contact details or impact claims. Required data absent -> draft/information only. No production auto-seed overwrite; migrations and seed explicitly scoped.

## API conventions

Use `/api/v1/...` proposed versioned endpoints or equivalent consistent existing repo conventions. JSON where appropriate, `application/x-www-form-urlencoded` support for progressive forms if designed; same server validation. Public response excludes internal IDs/fields. No sensitive GET query strings. Correlation ID random. `Cache-Control: no-store` for submissions, payment, auth, preview, admin; correct CORS/CSRF, same-origin by default. Public content rendered server-side; no generic anonymous collection API exposing drafts or all records. Return consistent safe errors, field errors only for submitted fields, never DB stack.

Example conceptual response shape (not implementation):

```json
{ "ok": true, "reference": "ASF-opaque-reference", "message": "Your request has been received." }
```

```json
{ "ok": false, "code": "VALIDATION_ERROR", "fieldErrors": { "contact": "Provide a phone number or email address." }, "correlationId": "opaque-id" }
```

Suggested statuses: 201 new success, 200 idempotent success, 400 malformed, 401 unauthenticated, 403 forbidden/disabled (safe explanatory code), 404 unknown/unpublished, 409 conflict/stale version, 413 oversized, 422 invalid data, 429 rate limit with retry-after, 503 temporarily unavailable. For payment async use pending state/202; do not return details that enable enumeration. Gate error consistent for direct endpoints, including cached UI.

## Public endpoints

| Endpoint | Input / response | Guards / behavior |
|---|---|---|
| `POST /api/v1/admissions` | form version, minimal approved fields, consent, idempotency key -> opaque reference | `interest_open`/`application_open` as approved; validate mode/schema; durable record+job; no automatic decisions |
| `POST /api/v1/visits` | version, contact, preferred local date/window, count, consent -> pending request reference | Visit request gate, validate IST policy; not confirmed |
| `POST /api/v1/volunteers` | version, approved role/contact/availability, consent -> ref | Volunteer gate, safeguarding policy |
| `POST /api/v1/enquiries` | category, contact, message, consent -> ref | Enquiry gate, spam control, category ACL routing |
| `POST /api/v1/donations/order` | amountPaise, purpose, frequency, donor eligibility/notice, idempotency -> provider public checkout params + opaque intent | Live/test separation, source eligibility, amount/server policy checks, hosted checkout only |
| `POST /api/v1/donations/verify` | opaque intent plus provider callback parameters -> pending/verified safe status | Verify provider signature/order/payment amount & authoritative status; never client proof alone; session/token scoped |
| `POST /api/v1/payments/webhook/[provider]` | raw signed payload, provider event headers -> accepted/no duplicate | Verify exact bytes/signature before parse, dedupe, transaction+job, process existing transactions even if new payments off |
| `GET /api/v1/donations/status` (optional) | short-lived scoped token via secure session or approved mechanism -> minimal status | No public lookup by sequential id/email; no-store; rate limit; don't expose donor data |
| `GET /api/v1/receipts/...` (optional) | authenticated or expiring signed capability after identity policy -> file | Non-enumerable; authorization; no-cache, expiry and revocation; no public PII |
| `GET /health/live`, `/health/ready` | minimal health status | No version/secrets/PII; readiness checks dependency availability, restrict detailed metrics |

If generic Payload REST/GraphQL routes exist, explicitly deny anonymous private reads/creates/updates and bypass-sensitive operations; test both REST and GraphQL/Local API where enabled. Do not introduce a broad generic public `POST /forms/:anything` with unvalidated schema.

## Admin domain actions (server authenticated)

Native Payload actions or custom authorized endpoints; every action checks role, record scope, field permissions, expected revision and CSRF. Audit operations, paginate reads. Examples: `saveDraft`, `preview`, `validateRelease`, `publishRelease`, `rollbackRelease`, `withdrawAsset`, `assignRequest`, `transitionRequest`, `sendApprovedResponse`, `exportScopedQueue`, `approveOperationalPolicy`, `disableFeature`, `initiateRefund`, `approveRefund`, `reconcilePeriod`, `issueReceipt`, `handlePrivacyRequest`. Payment capture is provider event only; not an admin button. No self-assigned elevated roles. Export/receipt/download short-lived secure, logs redacted and access reviewed.

## Required boundary tests

- Anonymous direct reads of drafts, private collections, private media, receipt IDs and admin endpoints fail; authenticated low privilege cannot escalate or cross queues, including direct CMS API and Local API wrappers.
- Invalid/unknown fields, unsafe URLs, unsupported block schema, missing approved asset, contrast violation, role/status tampering, stale version, disabled gate and publish conflict rejected.
- Duplicate submissions/jobs and events produce one record/side effect; concurrent publishes preserve coherent release; concurrent refunds cannot over-refund; cache does not mix releases or preview with public.
- Confirm database migrations, backup/restore, index/query limits and transaction rollback on failed notification/job create. Verify no sensitive data in HTML, logs, telemetry, URLs, email subject, analytics or seed fixtures.
