# Launch readiness, hosting and maintenance

**Production is not authorized by this document.** Build intended capabilities in development/staging, launch verified information first, activate each operation only when its accountable owner approves the evidence. All facility/registration/contact and payment claims are unverified at planning time.

## Roles and responsibilities (assign actual people before launch)

| Responsibility | Accountable role |
|---|---|
| Mission, brand, facts, public claims, content approval | Foundation owner / authorized trustee |
| Admission, visit, volunteer eligibility and follow-up | Operations owner |
| Donation readiness, account ownership, receipts, reconciliation/refunds | Authorized finance owner + qualified tax/legal adviser |
| Privacy notice, retention, consent, rights and incident response | Designated privacy owner with counsel |
| Hosting, deploys, migrations, access, monitoring, recovery | Technical maintainer |
| Accessibility, visual approval, asset provenance | Design/content owner with maintainer |

An individual may hold multiple roles at a small organization, but do not replace capability checks with UI labels. Use named accounts, approved delegation, backup personnel and documented escalation. Finance approval and gate administration remain audited and separate from ordinary editing.

## Environment plan

| Environment | Data / access | Payments / notifications |
|---|---|---|
| Local | Synthetic seed, local DB, environment example only | Mock adapter/test provider, mail sink |
| Staging | Isolated DB/storage/credentials, private access, noindex | Sandbox only, sink or explicitly approved test recipients |
| Production | Separate credentials and managed persistent DB/object storage, approved domains and accounts | Default disabled; actual provider mode only upon approval |

Do not clone production PII to local/staging. Use sanitized fixture generator instead. No secrets in git, Markdown, screenshots, logs, build-time public env or client bundles. Secrets managed by approved host/provider; rotate after suspected exposure or access departure. Provider webhooks use environment-specific endpoint, secret and account validation. Verify TLS, region/processor agreements, network and access controls. Hosting choices and cost depend on owner budget and current quotes: compare compute, database, backup, object storage/egress, email, observability, domain, staging, provider fees and maintenance. Choose managed services where they materially reduce risk; no unverified free-tier capacity assumptions.

## Deployment workflow

1. Confirm approval, branch/commit, dependency lock, migrations and no pending destructive operation. CI runs lint, typecheck, unit/integration, build, targeted E2E and secret/dependency checks. Use reproducible production build; immutable artifact and version tag. Pin runtime compatible with approved stack.
2. Rehearse migration on synthetic staging with representative volume. Prefer expand/contract schema changes; backups before destructive or irreversible migrations, deployment lock, one migration runner. Keep compatibility during rollout. Document rollback feasibility; reverting code alone may not revert schema.
3. Validate staging at production-like URL and traffic profile; verify cache, CSP/headers, public metadata, private preview, media uploads, email and synthetic workflow/closed gates. Perform restore drill before launch.
4. Approve production secrets, DNS/TLS, deploy artifact, run migration and smoke tests on closed-gate informational site. Use actual approved content release. Verify published release pointer, private routes, backups, noindex removal only for intended public routes, error monitoring. Do not enable operational endpoints merely to test deployment.
5. Activate one approved feature at a time. Record evidence, approver, mode, time and previous state; verify UI and endpoint behavior, monitor queue and error rates. Do not test real payment without separate explicit authorization; use sandbox rehearsal as default.
6. Rollback/disable promptly on critical failure; record incident and re-open only after re-verification.

## Independent readiness checklist

| Feature | Evidence / required approval |
|---|---|
| Informational site | Legal identity and actual status, contact/address if displayed, approved brand/assets, privacy/accessibility information, verified copy and policies, domain and hosting ownership |
| Enquiry | Named staff and reliable channel, privacy/retention, consent notice, response process, spam protection, verified notification delivery |
| Admission interest / application | Actual readiness, approved eligibility/assessment/waitlist and non-guarantee messaging, secure data process, staff and capacity policy, separate gate mode |
| Visits | Verified address/location, accessibility arrangements, visit policy and availability, staff confirmation workflow, cancellation process |
| Volunteers | Approved age/safeguarding, role list and supervision, consent, staff and follow-up procedure |
| Domestic donations | Verified legal/finance review, bank/provider KYC, compliant contribution classification, tax claims disabled unless specifically verified, successful sandbox signature/idempotency/reconciliation/refund tests, finance owner and written approvals |
| Recurring donations | Separate provider capability and legal review, cancellation and mandate lifecycle, customer support and reconciliation, independent gate |
| Foreign-source donations | Closed by default, requires specific legal approval/appropriate FCRA arrangements where applicable and separate design/security/finance review; never enable via ordinary content edit |

See 00, 10 and 13 for detail. Current applicable Indian legal obligations and commencement dates must be reviewed by qualified counsel at actual launch. This plan is not evidence of registration, 80G approval, FCRA eligibility or authorization to accept money. Do not publish empty certificate placeholders or misleading trust seals. If an owner cannot provide evidence, leave that feature off.

## Reliability and recovery

Proposed targets for owner approval: informational availability 99.9% monthly after stable deployment if budget supports it; critical private records RPO <=24h and RTO <=8h initially, tighter targets for financial state based on provider reconciliation and actual recovery test. RPO = acceptable data loss window, RTO = acceptable recovery time; these are planning goals, not measured capabilities. Prefer point-in-time recovery and object versioning where feasible, encrypted automated backups and restricted restore access. Verify actual backup retention with provider. Back up DB, media/object versions, release pointer, operational config, migration metadata and recovery documentation; secrets restored from secure store, not embedded in backups. Audit deletion/retention exceptions and backup expiry for privacy.

At least before launch, after material schema/storage changes and on a proposed quarterly cadence: restore to isolated environment, verify data counts, permissions, published release, private records, closed gates and media; simulate lost instance. Restore must never send real email, accept payments or expose restored data. For finance, reconcile provider ledger after recovery; never replay payments blindly. Document actual RPO/RTO, owner and gap remediation. If backup/restore fails, do not activate real data collection until corrected.

## Monitoring and incident response

- Monitor public uptime/status, server error rate, latency, DB/storage capacity, failed jobs and queue age, gate changes, admin security events, provider webhook delivery and reconciliation discrepancy. Use privacy-reviewed tools; no raw form payloads, donor identities, email bodies, session tokens or sensitive identifiers in logs. Use correlation IDs and minimal structured logs.
- Suggested alert policy (tune in staging): repeated 5xx or public downtime, failed critical job after retries, unexplained donation mismatch, suspicious role/gate changes, backup failure, abnormal auth/abuse, storage nearing limit. Assign actual notification channels and escalation; no fabricated contact SLA. Audit alert access and periodic test.
- Incident: identify scope; stop affected feature (payment/intake kill switch) and preserve minimal evidence securely; revoke/rotate affected credentials, isolate service if needed, notify accountable owner; assess privacy/financial impact with adviser and perform required notifications under applicable timelines; fix and verify; reopen only with explicit sign-off. Keep incident log and retrospective. Never expose personal details in public status updates.
- Content issue: unpublish/rollback release independently; purge caches and revoked media where feasible, correct public messaging. Privacy deletion/withdrawal needs authorized workflow and public URL/cache considerations.
- Payment issue: disable new checkout, keep verified webhook processing/reconciliation operating where safe; preserve ledger and outbox, reconcile with provider, authorized refund path only, do not mutate history to hide errors. Coordinate provider support and finance owner.

## Routine operations (proposed cadence)

| Frequency | Activity |
|---|---|
| Daily when active | Review new enquiries, visits/applications/volunteers, queue failures, payment discrepancies, security alerts; staff workload determines agreed SLA |
| Weekly | Review pending cases, content accuracy, failed email, gate status, availability/capacity; authorized finance reconciliation as policy requires |
| Monthly | Dependency and runtime patches, role/access review, privacy/retention jobs, media and broken links, uptime/vitals, backup health, cost review |
| Quarterly | Restore exercise, accessibility/manual journey review, incident drill, content/asset rights and policy review, audit privileged changes |
| On material change | Legal review, threat model, migration, browser/role/payment tests, owner acceptance before publish/enable |

No automated reminder or external action is created by this plan. Actual cadence and named ownership must be set by the foundation.

## Final launch evidence packet

- Approved content and logo assets, factual/asset/consent records; actual privacy and legal materials (restricted where required).
- G0–G6 approval history, production architecture/configuration inventory without secrets, commit/build versions, migration and recovery results.
- 14 acceptance matrix, desktop/mobile browser screenshots, accessibility manual and automated evidence, performance lab and later field reports, security/role tests.
- Feature readiness records including donation sandbox evidence and finance/legal authorization; closed gates confirmed by endpoint tests.
- Domain/hosting/account ownership, staff training and support/escalation channels, monitoring and backup runbooks, unresolved noncritical issues and owners.

Launch only after evidence supports the actual released state. No promise of future operational capability is a substitute for readiness.
