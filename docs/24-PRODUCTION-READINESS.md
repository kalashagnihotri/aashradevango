# Aashrayalaya website production readiness

Reviewed 6 December 2026 against the public Vercel site and source commit [ed57adc](https://github.com/kalashagnihotri/aashradevango/commit/ed57adc).

**Recommended launch scope.** Start with a verified informational site. Families should be able to understand the current status of the home, find practical information and reach a staffed foundation contact. Open website enquiries, admissions, visits, volunteering and donations individually when their owners approve the operations and the technical checks pass.

Use the approved eight-chapter Cinematic V2 homepage, photography and palette as the design baseline. The [Studio specification audit](23-STUDIO-SPEC-AUDIT.md) remains the reference for the broader admin backlog.

## Audit findings

| Area | What the review found |
|---|---|
| Live release | All 28 public routes returned HTTP 200 on the Vercel alias. The alias still points to the earlier Studio build recorded at [f854188](https://github.com/kalashagnihotri/aashradevango/commit/f854188). The interior layouts and CMS settings at ed57adc are on GitHub and still need a hosted candidate. |
| Homepage and navigation | The homepage menu primarily goes to chapters. Its “Admission & visits” link leads to /admissions. There is no direct link to /visit or /contact in the current homepage HTML. Both destinations already exist on the site. |
| Public content | The current Contact page still says official contact details will appear once confirmed. Transparency has no published records in its starting content, several policies say “Under review,” and Stories and Events have empty states. Care and visit copy depends on confirmed operations. |
| Domain and search | The Vercel site sends a noindex, nofollow header, and its robots file disallows crawling. The compiled homepage has a title and description, with canonical and social metadata work open. Both the .com apex and www returned HTTP 503 from this review environment. DNS ownership and official-domain readiness remain unverified. The two duplicate cinematic URLs returned HTTP 200. Hosted design experiments and unauthenticated private previews returned 404. |
| Local browser review | The latest build rendered all 28 routes at 390 and 1440 pixels with no horizontal page overflow or browser exceptions. Axe checks on 12 routes at both widths found one issue on the homepage at both sizes. The brand link’s accessible name does not match the visible label. Screen-reader and real-device sign-off remain open. |
| Mobile transfer | Three cold local Chromium runs at 390 × 844 recorded about 1,047 KiB transferred through page load on the homepage, 463 KiB on About, and 310 KiB on Admissions. The homepage needs a request breakdown against the 650 KiB first-viewport target. The through-load totals serve as a lab signal. Field data and a comparable hosted test remain open. |
| CMS and media | Staff can preview, save, publish and roll back content. The CMS published-usage calculation applies the reel count before accounting for disabled cards. The public renderer filters disabled cards first. The [Studio audit](23-STUDIO-SPEC-AUDIT.md#concrete-limitations-found-during-this-audit) records the same source-level issue. |
| Operations and money | Intake, the unified inbox, the notification outbox and the INR ledger use the synthetic local workflow. Hosted intake shows information-only states and giving stays closed. An editable CMS button or availability label alone cannot activate a real workflow. |
| Release and staff controls | The repo has targeted QA scripts and local testing evidence. There is no checked-in GitHub Actions workflow, and the umbrella QA script still contains assertions from the former homepage. Publish/rollback is implemented. Enforced staff MFA, a hosted restore exercise and tested alert delivery still need evidence. |

The hosted audit used guest requests only. The visual, Axe and mobile transfer checks used the latest local production build with synthetic content. Staff editing, publishing and rollback evidence comes from the [interior page checkpoint](18-STATUS.md#public-interior-pages). Live workflows, real-device behavior, DNS ownership and field performance require their own checks.

## Page-by-page review scope

| Pages | Review focus |
|---|---|
| / and /sitemap | Make the Cinematic homepage a reliable entry point for all primary journeys. Check sitemap destinations, homepage deep links, duplicate URLs and navigation labels. |
| /about, /mission, /care, /care/daily-living, /life | Verify free-care wording, the status of the home and the scope of planned or available care. Explain how a family can find out what support is available. Distinguish the actual home from concept photography. |
| /gallery, /stories, /events | Confirm ownership, captions and the representation of people and places. Review mobile placement. Use dated, owner-approved updates or an intentional empty state. |
| /admissions, /admissions/apply, /visit, /visit/request | Lead with current availability. Check eligibility and visit information against owner decisions, and make it clear how to proceed when requests are closed. |
| /support, /donate, /donate/result, /donation-policy | Make approved ways to help clear. Keep closed checkout and private result states understandable and free of test messages. |
| /get-involved, /get-involved/volunteer, /get-involved/partnership | Distinguish the volunteer and partner paths. Confirm which opportunities are real and who will handle each enquiry. |
| /contact, /faq, /transparency, /privacy, /terms, /accessibility, /safeguarding | Publish a staffed contact, actual responses to practical questions, approved records and effective policies. Test the contact feedback channel from mobile. |

## P0 · Informational launch

Every task is open. Roles below are proposed until the foundation assigns named owners.

| ID | Task | Owner | Acceptance criteria |
|---|---|---|---|
| P0-01 | Verify public facts and contact details | Foundation owner | Approve the public name, home status, location wording and at least one staffed foundation email or phone. Update Contact, the homepage footer and Transparency. Verify the displayed contact links. Publish only registration records approved for public release, with private details removed. |
| P0-02 | Publish approved policies and safeguarding information | Foundation owner and privacy adviser | Privacy, terms, accessibility and safeguarding pages have approved copy, effective dates and the applicable feedback or complaint channel. The giving policy accurately reflects the closed state. Review the contact-only launch scope while website forms remain closed. |
| P0-03 | Review every public route and approve a CMS content release | Publisher and operations owner | About, Mission, Care, Daily Living, Life, Gallery, Admissions, Visit, Support, Get Involved, FAQs and policy pages agree on what is available. All closed form or giving destinations explain the situation and a useful next step. Decide how to present empty Stories and Events. Record the approved CMS release revision. |
| P0-04 | Fix the homepage’s direct routes and brand link | Developer and publisher | Visitors can reach Contact, Admissions and Visit directly through clearly labeled homepage navigation or footer links. “Admission & visits” either reaches a page that covers both or becomes specific. The brand link’s accessible name includes the visible label. Test touch, keyboard, voice control and the JavaScript-disabled route paths without changing the approved chapter sequence. |
| P0-05 | Approve public media and fix published usage tracking | Developer and publisher | Review placement crops, alt text, concept captions, ownership and attribution. The CMS usage view and the public reel pick the same visible cards when an early card is disabled and the count is limited. Test an approved upload, blocked publication, asset withdrawal and rollback on protected staging. |
| P0-06 | Rehearse the latest release on a protected host | Developer | Build a protected candidate from the latest approved source with isolated database, storage and credentials. Rehearse the additive interior-page migration from the prior schema. Verify all public routes, assets, author-only drafts, role permissions, CMS publication, code rollback, content rollback and closed operational gates. Record the build and migration revisions. |
| P0-07 | Connect and verify the official domain | Foundation owner and developer | Confirm the preferred hostname, DNS ownership, HTTPS and the alternate host’s redirect. The Vercel alias, application origin, Payload URLs, cookies, canonicals and form/preview origins agree. Staff can sign in and preview pages on the intended host. |
| P0-08 | Set indexing, canonical and social-preview rules | Developer and publisher | Approved pages become indexable on the official domain after sign-off. Admin, previews, demo routes and transaction pages stay excluded. The sitemap and page metadata use the official origin. Resolve duplicate cinematic URLs, verify the homepage and representative social cards, and submit the sitemap. |
| P0-09 | Complete staff access and secret management | Technical maintainer | Staff use named, least-privilege accounts and enforced MFA or an approved identity provider. Test invite, reset, access recovery, revocation and publisher/editor separation. Rotate the deployment credential previously shared in chat and replace any active setup-only credentials. |
| P0-10 | Verify storage, backup and recovery | Technical maintainer | Confirm database recovery options and persistent private object storage. Restore a backup into an isolated environment and verify releases, media, access and closed gates. Record the measured recovery time, recoverable data window, owner and rollback steps. |
| P0-11 | Add automated release gates | Developer | CI runs lint, types, migrations/tests, dependency and secret checks, a build and the current browser suites. Replace the old homepage assumptions in the umbrella QA script with Cinematic and interior journeys. A failed check prevents promoting a candidate. |
| P0-12 | Finish browsing, accessibility and performance QA | Developer and owner’s reviewer | Recheck the homepage label fix and cover 200% zoom, focus, reduced motion, no JavaScript, keyboard, VoiceOver and another screen reader, plus physical iOS Safari and Android Chrome. Break down the homepage’s cold mobile requests and optimize responsive photographs and loading. Compare the protected hosted candidate against the mobile performance targets in [Quality and SEO](14-QUALITY-SEO-PERFORMANCE.md). |
| P0-13 | Prepare monitoring and record final owner approval | Technical maintainer and foundation owner | Verify that alerts for downtime, server errors, failed publishing and backup failures reach the assigned responder. Assign escalation and maintenance owners. A final guest check confirms the expected domain, CMS revision, index settings, private routes and closed operational features. Record sign-off before promotion and indexing. |

## P1 · Public and editor polish

These tasks can proceed with the launch work. The informational release can go ahead once the foundation accepts any remaining usability tradeoffs.

| ID | Task | Acceptance criteria |
|---|---|---|
| P1-01 | Improve the next step on each main page | Admissions leads with availability and what families should prepare. Visit leads with verified practical information and request status. Support and Get Involved lead with useful ways to help. FAQs link to the relevant guide, contact or policy. |
| P1-02 | Refine photography and reading rhythm across interior layouts | Review all four layouts with approved long and short copy. Validate captions and crops on phone, tablet and desktop. Use distinct, rights-cleared images where they add information and rehearse the gallery with zero, one and multiple entries. |
| P1-03 | Check site-wide naming, navigation and error pages | Use consistent labels across header, breadcrumbs, footer and sitemap. Test links, a useful 404, and recovery from unavailable pages or media. Keep confirmed review routes and demo content outside the public release. |
| P1-04 | Run a first-time staff editing session | A staff member changes a section, uploads a photo, checks the phone crop, reviews the diff and publishes or cancels without help. Fix significant confusion points and document the required day-to-day actions. |
| P1-05 | Define real updates and stories | Choose who maintains Stories, Events and gallery updates and what can be published safely. If there will be regular updates, add dates, editorial state and archive or expiry behavior. |

## Feature gates · Before accepting real submissions or funds

Owners can approve these features individually after the informational site launches. Rehearse with synthetic requests, approved test recipients and provider sandbox accounts.

| ID | Feature | Acceptance criteria |
|---|---|---|
| F-01 | Live enquiries and privacy operations | Approve the minimal contact fields, notices, retention and access. Build the production case store and verified notification delivery with retries, duplicate protection, staff assignment and tracking. Rehearse a request through response and approved retention or deletion. |
| F-02 | Admissions | Approve eligibility, capacity, guardian or representative consent, and assessment or waitlist practice. Implement a secure, staff-led workflow and verify a synthetic submission through review, decision and communication. |
| F-03 | Visit requests | Confirm location, accessibility, hours, staffing and cancellations. Enforce capacity across concurrent requests. Rehearse request, individual confirmation, reschedule and cancellation with accurate messages. |
| F-04 | Volunteering and partnerships | Approve roles, screening, supervision and safeguarding. Verify the two request paths, staff routing, retention and follow-up before enabling either form. |
| F-05 | One-time domestic giving | Obtain documented finance, legal, bank and provider approval. Integrate a supported hosted checkout. Reconcile sandbox receipts, failed payments, duplicate provider events and refunds. Verify source eligibility controls, finance permissions, ordinary vs tax-eligible receipt wording and an emergency stop. |
| F-06 | Monthly giving, tax claims and foreign contributions | Approve these separately. Confirm the mandate, cancellation and reconciliation lifecycle before monthly giving. Use verified eligibility and adviser-approved wording and reporting for tax claims. Keep foreign contributions closed pending specific legal, banking and technical approval. |

For the applicable privacy obligations and senior citizen home requirements, have the foundation’s adviser check the current launch context and Himachal Pradesh requirements. [MeitY DPDP Rules and enforcement timeline](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025%3B) · [Ministry of Social Justice minimum standards](https://socialjustice.gov.in/writereaddata/UploadFile/88731710935901.pdf#page=1) · [FCRA official portal](https://fcraonline.nic.in/)

## Work order

1. Run public content approvals (P0-01 to P0-03) in parallel with navigation/accessibility fixes (P0-04) and the hosted candidate (P0-06).
2. Verify media and production gates for domain, indexing rules, staff access, backups, CI, and browser quality (P0-05 and P0-07 to P0-12).
3. Review public pages against the approved CMS revision, test alerts and take the final launch decision (P0-13).
4. Open operations one feature at a time. Keep the general transition editor, additional device overrides, bulk media tools, detailed analytics and other [deferred Studio improvements](23-STUDIO-SPEC-AUDIT.md) in their existing backlog.

## Implementation backlog · 9 December 2026

Work through these tasks on `development`. Review an actual preview after each batch. Reopen a task if regression checks expose a gap, then continue with the next eligible task.

| Order | Task | Acceptance |
|---|---|---|
| 1 | Make the staff dashboard easier to scan | Show the daily editing and publication actions first. Keep the role-scoped intake and full record directory discoverable without opening both by default. Verify navigation, keyboard, small screens and role visibility. |
| 2 | Simplify Homepage Studio and Interior Pages | Group edit controls by purpose, preserve the current selection and keep the real preview visible. Provide an obvious path to copy, media, layout, motion and less common settings. Test one complete draft edit on desktop and phone, including undo and save feedback. |
| 3 | Audit and close preview gaps | Inventory editor fields by their owning screen. For each visual or behavioral config, test the unsaved value in the real preview or a representative interaction preview. Include typography, theme, CTA configuration, device crops, chapter and reel timing, section order, forms, and inherited defaults. Keep preview mutations isolated from published state. |
| 4 | Improve media and release checks | Correct disabled-card usage counts, surface broken links and missing photo descriptions, and make publish blockers link to their exact editor. Verify approval, publication and rollback with synthetic media. Evaluate bulk media and responsive variants against actual editor use. |
| 5 | Measure and improve loading | Record cold desktop and phone request breakdowns for the homepage and every major layout. Prioritize the first image, eliminate unnecessary eager bytes, and defer below-the-fold media or motion. Compare repeatable measurements against the 650 KiB mobile first-viewport budget and preserve motion and fallback behavior. |
| 6 | Finish and verify the public routes | Check each route in the page-by-page scope above at phone, tablet and desktop sizes. Verify headings and page actions, navigation, empty and error states, closed forms, keyboard focus, reduced motion, and media fallbacks. Keep official facts and policy copy under owner review where evidence is still required. |
| 7 | Verify the release candidate | Run the build, lint, type checks, unit tests, accessibility checks and browser workflows. Push each reviewed batch and verify a Vercel preview. Keep the live deployment and real operations separate from preview tests. |
| 8 | Review the next set of improvements | After the checklist passes, rerun the route and Studio audits. Add concrete regressions and usability gaps to the backlog, ordered by visitor or staff impact. |

Content approvals P0-01 to P0-03, live submissions and payments, and named staff feedback remain separate inputs. Development can complete the rendering, empty states and synthetic rehearsals while those inputs are pending.

### Evidence from the development preview

- The workspace, chapter disclosures, search-result sample and shared visible-card selection are implemented. The settings-by-settings preview inventory is in [Studio specification audit](23-STUDIO-SPEC-AUDIT.md).
- The homepage now comes in below the 650 KiB first-viewport budget in the cold local Chromium check. Repeat the measurement on the official host and representative phones once those environments are available.
- Automated browser accessibility scans checked every public route and the missing-page state at desktop and phone widths. Physical-device and assistive-technology testing remain in P0-12.
- Prioritize a first-time staff session, approved factual copy and contacts, and a rehearsal that uses isolated hosted CMS storage. Those checks still need real participants or separate environment inputs.
