# Public intake and donation workflows

## Common interaction pattern

Minimal, respectful, English-only, no public account. Labels above fields; plain-language help and required markers; input types/autocomplete; mobile-friendly validation. Use one short form when possible (admission can use 2–3 steps if approved, with progress and review). Do not force birthdate/medical records/government IDs in initial intake. Never infer incapacity or automate acceptance. A family member may enquire on behalf of an elder if they are authorized; provide explanation and review consent. Privacy notice version recorded with affirmative consent/acknowledgement appropriate to approved policy; optional newsletter consent separate and unchecked. No request-based marketing by default. Provide verified assisted contact once available.

### Common server behavior

- Server checks feature state, form schema version, content length, allowed options, contact and notice/consent; client validation mirrors but never replaces server. Use accessible rate limiting and abuse protection, honeypot/anti-bot with fallback; no blocking inaccessible CAPTCHA by default. Normalize safely (email lower-case domain; phone validated for expected region, accept reasonable format; do not overrestrict names). Reject unknown/forbidden fields. Max request size. No HTML/JS in free text.
- Idempotency token per submission; on retry, return same safe reference rather than duplicate record. Persist record and notification job in one transaction. HTTP failure shows retry and keeps entries, no false success. Avoid saving PII in browser storage; temporary state in memory. For no-JS core forms, server post/redirect/get where feasible; accessible contact fallback when disabled or third-party checkout needs JS.
- Confirmation: neutral opaque reference (e.g. random `ASF-...`, not sequential sensitive ID), summary of next step, no private details in URL/email subject, no promise of admission/booking. Email optional notification with reference only and approved contact; staff accesses details in authenticated admin. Do not disclose applicant existence to arbitrary unauthenticated lookup. No public status lookup without secure identity verification (defer).
- UI states: information-only, active, submitting, validation error (focus error summary + links/inline), network error, success, duplicate idempotent return, temporarily unavailable/closed, rate limited. User can edit before submitting; loading button prevents double submission; avoid animation delay. Screen-reader announcements and focus management.

## Admission

### Configurable modes

`information_only` (default) -> `interest_open` (after approved contact/privacy) -> `application_open` (after approved criteria/service capacity). Separate pause/close state. All admission applications human reviewed. Do not automatically approve/reject by age, financial or health attributes; staff uses approved process and may ask for necessary details via secure authorized channel.

### Proposed intake schema (subject to U04/U08)

| Field | Interest | Application | Validation / reason |
|---|---|---|---|
| Applicant/contact name | Required | Required | 1–120 chars, Unicode names |
| Applying for self / another | Required | Required | Allowed option; if another show consent/authority guidance |
| Elder name | Omit initially | Optional or required only if approved | Minimize; no public display |
| Relationship | Optional | Required if another, options incl. other | Do not require irrelevant family details |
| Phone/email | At least one | At least one | Valid contact; do not collect both unnecessarily |
| Preferred contact method/time | Optional | Optional | Approved choices, don't promise exact time |
| District / state | Optional | Optional or required if policy needs | Do not ask precise address yet |
| Age band | Omit or optional | Only if eligibility approved; no DOB by default | Human assessment, no automated exclusion |
| What would you like to discuss? | Optional short message | Optional limited text / approved broad care needs choices | Warn not to include medical reports/IDs/sensitive details; max 1000 chars |
| Consent / notice | Required approved text | Required approved text + third-party authority acknowledgement where appropriate | Record notice version and timestamp |

Never collect Aadhaar, PAN, ID scans, full medical history, prescriptions, diagnostic details, bank data or photos via this public intake. If specific data becomes necessary after approval, design a separate secure, purpose-limited workflow with qualified staff, not a generic upload field.

### State machine

`new` -> `assigned` -> `contacted` -> `under_review` -> `needs_followup` / `waitlisted` / `accepted` / `declined` / `withdrawn` -> `closed` -> `archived` (retention policy). Allowed transitions explicit; acceptance/decline requires authorized human reviewer, recorded reason, and approved communication. `accepted` means administrative decision, not a clinical/resident record. Reopen authorized with audit. Interest records may close after contact or convert into a separately consented application; link rather than silently escalating collected data. Add internal notes restricted and concise, not clinical history. Timeline is append-only audit, timestamps UTC, display IST.

## Visit requests

Default `information_only`. After policy, `request_open`. Start with preferred date and window, not public real-time slot booking: staff confirms manually to reduce concurrency complexity. Required contact name, at least one phone/email, preferred date/window from approved ranges, number of visitors (bounded and approved), reason/category optional, accessibility assistance request optional with privacy warning, notice acknowledgement. No names of every visitor or unnecessary medical info. Dates in Asia/Kolkata, no past/blackout dates, horizon/config and lead time approved, server validates local date. If auto slot inventory added later, enforce transactional unique capacity/hold and expiry; not initial scope.

States `new` -> `assigned` -> `proposed`/`confirmed` -> `completed`/`cancelled`/`no_show`, reschedule permitted with audit and explicit communication. Pending receipt is not booking confirmation. Staff sends approved confirmed date/time, directions and policies via minimal notification. Cancellation/rescheduling through verified staff contact initially; do not allow unauthorized public record changes. Handle closed/holiday/timezone and duplicates.

## Volunteers / partnerships

Default information-only until safeguarding and supervision policy approved. Fields: name, at least one contact, city/district optional, areas of interest from approved opportunity categories, availability, short relevant experience optional, age eligibility self-attestation only after minimum-age rule confirmed, notice and appropriate consent. Do not assume minors may volunteer independently. No sensitive background checks or ID uploads on public form. States `new`, `assigned`, `contacted`, `screening`, `approved`, `declined`, `withdrawn`, `closed`, `archived`. Approval never provides automatic resident access. Partnerships/CSR/in-kind enquiries routed to approved staff via general contact; no promises of legal CSR recognition.

## General enquiries and feedback

Name (optional if anonymous feedback explicitly supported), contact at least one for reply, category (`admission`, `visit`, `volunteer`, `support`, `feedback`, `other`), message <=1000–2000 characters, privacy notice. Separate safeguarding/complaint escalation route when approved (restrict case access). Status `new`, `assigned`, `in_progress`, `awaiting_reply`, `resolved`, `closed`, `spam`, `archived`. No emergency claims; warn not to send urgent health details. Anti-abuse controls; allow legitimate users to contact without inaccessible bot checks. Staff response templates reviewed; no sensitive info in notification subject.

## Donations — gated feature design

**Default off in production, test mode only on staging.** This plan does not grant legal permission or guarantee provider onboarding. Build complete domestic payment capability with one-time gifts, recurring support (separate approval/provider mandate), ordinary receipts, refunds, reconciliation, optional campaign selection, in-kind/partnership enquiry. Tax benefits and foreign contributions are independent gates. Current applicable laws/forms and provider contract must be reviewed by authorized CA/counsel before live use. No live QR/bank details or test checkout on public production site when disabled.

### Visitor experience

Support page -> Donation page (only when enabled) -> choose one-time vs recurring (one-time default; no preselection of recurring); select approved cause/general fund, suggested amounts/custom INR, display currency/total and frequency clearly -> minimal donor name/contact, approved source-of-funds eligibility declaration and privacy/receipt choice -> review -> hosted checkout -> pending/verifying status -> confirmed only after server verification -> ordinary acknowledgement/receipt and finance record -> refund/cancellation instructions. Guest giving, no account requirement. Anonymous public recognition option does not erase legal record requirements; no public donor names unless explicit permission.

- Suggested amounts configurable in approved minor units, e.g. test seed ₹500/₹1000/₹2500 clearly test-only; finance approves live min/max. Do not claim specific impact per amount unless evidence. Amount integer minor units (`amountPaise`), currency fixed INR initially; min/max, frequency and campaign validated server-side. No floating-point rupees for accounting.
- Avoid misleading donation pressure, countdown, guilt, hidden recurring, prechecked tips or fee coverage. Any fee/recurring mandate terms disclosed. Payment details handled by provider, never collect/store card number, CVV, UPI PIN. Checkout availability depends on legally approved payment methods and provider capabilities.
- Require source eligibility checks appropriate to FCRA, not just IP/currency/location or passport guesses. Foreign-source fundraising disabled until approved compliant workflow exists; block ambiguous/ineligible source rather than claim INR is automatically domestic. If policy cannot reliably gate provider methods, keep payment off.

### Payment architecture and state machine

Provider adapter (`createOrder`, `verifyCheckout`, `fetchPayment`, `verifyWebhook`, `refund`, `createSubscription`, `cancelSubscription`, `fetchSettlement` as supported); Razorpay candidate, evaluate onboarding/charity support/UPI/cards/recurring/refunds/current terms and compliance before selection. No vendor price quote assumed. Test and live credentials/endpoints/data separate. No private keys in CMS, client bundle or logs.

1. Server checks `domesticDonationsEnabled`, source declaration, campaign, amount and notice. Creates immutable donation intent with idempotency key, expected amount/currency and policy version; creates provider order on server. Store mapping unique provider order ID. If request fails between local/provider create, use deterministic correlation/idempotency supported by provider or reconciliation job to avoid duplicate orders; document provider-specific behavior.
2. Frontend receives only checkout public parameters; hosted checkout collects payment. Browser success callback is advisory; server verifies provider signature against stored order and fetches status/amount/currency. Never accept client-provided amount/state or mark success from redirect alone.
3. Webhook endpoint validates signature on exact raw request bytes, provider event ID unique, persists deduplicated event + transaction/job, processes out-of-order events safely. Re-fetch authoritative status if necessary. Verify provider order/payment belongs to known intent and matches amount/currency. Do not mark captured from mere authorization. Store minimal event fields; redact/seal retained raw payload only if operational/legal need. Event replay idempotent; retries/backoff/dead-letter with staff visibility.
4. State: `created` -> `checkout_pending` -> `authorized` -> `captured` -> `receipt_issued` (separate receipt entity) or `failed/expired/cancelled`; `captured` may have `partially_refunded/refunded/disputed` tracked through separate transactions; settlement/reconciliation status independent. Unknown/out-of-order states cannot regress capture or duplicate receipt. A confirmed gift can later refund; ledger immutable, append reversing events, not overwrite original amount. Payment event and status updates transactional. Reconciliation against provider settlements/bank records; differences investigated, never manually fabricate captured state.
5. Recurring: provider-supported mandate/subscription explicit consent and terms; states pending/active/paused/cancelled/expired; each charge separate verified donation transaction and receipt if applicable. Cancellation simple via approved provider/account/support path; confirm effective timing. Do not collect recurring until legal/provider/cancellation/retry process tested. Test authorization failure, charge retry, cancellation and duplicate events.
6. Refunds: authorized finance initiates allowed amount <= captured minus refunded/pending, approve according to policy, provider idempotent request, record pending -> processed/failed. Do not promise instant refund. Reconcile and void/amend ordinary receipt as legally appropriate. Staff cannot delete ledger or edit payment amounts. Refund/cancellation routes remain available to authorized operators after fundraising disabled. Existing webhooks and settlement/reconciliation continue processing verified events when new payments are disabled.

### Receipts, reports and legal boundary

- Ordinary payment acknowledgement only after capture verified, unique immutable receipt number, date, legal entity info, donor details as required, amount INR, payment ref masked, approved wording, no automatic tax claim. Do not fabricate statutory tax certificates. Generate accessible HTML/email or PDF when implementation approved, secure short-lived download access (no public guessable URL). Link receipt to capture and refund/amendment history; retries cannot duplicate numbers. Tax-specific data collection only where current law/approval requires it and after privacy review, separate permission/retention.
- Finance report date ranges/timezone, test/live excluded appropriately, captured gross/refund/net/payment fees/settlement differences, counts by approved purpose. Use integer minor units and separate revenue/cash settlement concepts. CSV export role-scoped, sanitized against formula injection; log export and secure download. Current statutory formats verified by CA; no automatic filing assumption.
- Activation requires verified legal identity, bank/KYC/provider approval, current charity/tax and foreign-source restrictions, approved donation/privacy/refund notices, test end-to-end including failure cases, reconciliation, admin approval audit, and rollback switch. Foreign and tax claims stay off separately. See 13.

### Acceptance tests

Form: keyboard and screen reader, 320 mobile, labels, server rejects invalid/unknown fields and disabled features, duplicate submissions, stale schema, spam/rate limit and outage, correct privacy notice version, safe confirmation and authorized staff workflow. Donation: disabled route/API/test data isolation, server amount tamper, invalid/duplicate/out-of-order webhook, unknown order, pending callback, captured once, wrong currency, subscription cancellation, partial/full refund, settlement discrepancy, unauthorized receipt/export, no PII/log leakage, donor eligibility failure and provider outage. No live test transactions without explicit authorized release.
