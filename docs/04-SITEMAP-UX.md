# Sitemap, navigation and user journeys

## Information architecture

English-only at launch, semantic URLs, no locale prefix. Root site title and full wordmark. Group navigation to stay concise; no obligatory mega-menu. Proposed desktop nav: Our Story | Care & Life | Admissions | Get Involved | Contact. Main CTA is "Ask about admission" / "Apply for admission" depending on policy; secondary Support link (not a payment button while disabled). Visit is reachable directly via Care & Life or contact and a prominent home link. Logo links home. Footer lists all important routes and transparency/privacy/terms. Mobile menu lists straightforward links without hover-only behavior. Ensure keyboard/current focus and clear active route. If nav overflows, collapse earlier; do not shrink text.

| Route | Purpose | Visibility / action |
|---|---|---|
| `/` | Mission, place, care philosophy, practical paths | Public once approved; hero CTA driven by feature state |
| `/about` | Why we exist, values, legal identity, leadership and journey | Verified facts only |
| `/care` | Planned/verified services and scope | Detail sections, optional `/care/[slug]` for substantive content |
| `/life` | Daily life, community and environment | Vision copy until verified; not fictional day schedules |
| `/admissions` | No-fee mission, eligibility, status, process, FAQ | Information-only by default; CTA switches to interest/application if approved |
| `/admissions/apply` | Minimal intake | Server gated; noindex; link hidden or explanatory if off |
| `/visit` | Address, travel, accessibility, visit policy | Map link only once pin verified; no embedded map dependency |
| `/visit/request` | Request appointment | Server gated; noindex; pending, not confirmed until staff response |
| `/support` | Funding model, transparency, contribution paths | Public information; payment CTA disabled until approval |
| `/donate` | Donation amount and safe checkout | Server gated; noindex while disabled, preserve explanatory route |
| `/donate/result` | Private payment outcome/help | noindex/no-store; opaque token, no PII in URL |
| `/get-involved` | Volunteer, partnerships, in-kind support | Volunteer availability and policies verified |
| `/get-involved/volunteer` | Volunteer interest or application | Server gated; noindex |
| `/stories` | Verified updates/articles/events | Publish only approved items; no empty teaser on home |
| `/stories/[slug]` | Article/event details | Published only, no draft leaking |
| `/gallery` | Approved images of people/place/concepts | Label concept items and consent-controlled images; hide if no suitable assets |
| `/transparency` | Legal registration, reports, governance, giving policy | Show verified documents only; no fake certification |
| `/contact` | Verified channels, location, general enquiry | Form gated; accessible alternative channel |
| `/faq` | Frequently asked questions, grouped by topic | Accessible disclosures; no claims beyond policy |
| `/privacy`, `/terms`, `/donation-policy`, `/accessibility`, `/safeguarding` | Public notices/policies/contact | Reviewed, dated and versioned before corresponding features go live |
| `/sitemap` | Human-readable site map | Includes available routes only |
| `/admin` | Private CMS and work queues | Authentication/authorization, noindex/no-store |
| `/preview/*` (or authenticated draft mode) | Editor preview | Short-lived session, noindex/no-store, same renderer |
| `404`, error/maintenance | Explain issue, links to home/contact | Accessible, no hidden personal data/debug detail |

Optional new pages are from a registry with reserved system paths. Unique lowercase slugs, redirects on published slug change, no path traversal. Public site can support new custom editorial pages without adding route code; operational endpoints are fixed and cannot be redefined via CMS.

## Journeys and screen requirements

### J1 Elder or family seeking a home

Home or search -> Admissions -> read free-care mission and current intake availability -> review eligibility and process -> call approved contact or open short form -> review -> submit -> reference + next step -> staff assesses, contacts privately. If information-only, show that explicitly; do not collect anything until policy and channels are ready. If waitlist/interest only, form requests contact, not detailed medical facts. On success no claim of acceptance. No account/password requirement. Older users can use phone or trusted helper when authorized. No urgency or donation requirement.

### J2 Visit

Care/Life or Contact -> Visit -> verified location, directions, accessibility notes and visiting policy -> select preferred date/time window and contact info -> submit request -> clear “request received, not yet confirmed” -> staff confirms/reschedules/cancels with minimal email information. If not accepting visits, show reason/update channel only. Never display fake map coordinates or confirmation without staff action.

### J3 Donor

Home/Support -> understand mission and approved purpose -> read current fundraising status and verified governance -> (if legally enabled) choose one-time/recurring, amount/cause, review payment and applicable receipt/privacy -> hosted payment -> server verifies -> receipt/status -> finance reconciliation. If disabled, show non-financial interest/volunteering path only if active; never display live QR, bank details or collect money. No preselected recurring toggle, guilt wording or inflated outcomes. International contribution routes remain off independently.

### J4 Volunteer/partner

Get Involved -> current opportunities, eligibility and safeguarding expectations -> minimal interest/application -> confirmation and human screening. Optional partnership enquiry through contact category. Do not ask for government identity, health history or background check documents in initial form; staff follow approved separate process.

### J5 General visitor

Home -> About/Care/Life/Stories -> Contact/Visit. Clearly distinguish vision and operational facts. A person landing directly on a deep page can find the mission, status and appropriate contact without needing to watch animations. Provide footer links, breadcrumb on nested content and human sitemap.

### J6 Admin content editor

Invite/login -> content list -> select page -> select/reorder blocks -> edit content/theme override -> desktop/mobile preview -> validation warnings -> save draft -> request publish -> authorized publisher reviews verified claims and assets -> publish immutable release -> public revalidation -> audit history. Preview and published renderer identical except private draft data and editing cues. No automatic live publish on typing.

### J7 Admin operations staff

Login -> authorized work queue -> search/filter assigned records -> inspect minimal intake -> assign/update state -> add internal note -> send approved response -> close/retain/delete per policy. No public data read, no cross-role export. Independent payment admin workflow and legal gate controls.

## Accessibility and resilient navigation

- All task pages have one H1, breadcrumbs if nested, clear current status and a next action. No reliance on icon/color or custom hover to navigate.
- Use descriptive links (“Read admission criteria” not multiple “Learn more”). CTA is a real link/button, not canvas hotspot. Respect OS/browser history and hash navigation. No scrolling through a mandatory narrative to reach a form.
- Forms work with normal keyboard/tab and accessible status; progressive enhancement for ordinary submissions where feasible. Support no-JS information routes and offer verified human contact when interactive features require JavaScript. Never claim a form submitted if network failed.
- Any motion toggle must be discoverable, keyboard-accessible and persist locally without tracking. See 07.

## Analytics (proposed event names; no PII)

`page_view`, `nav_action`, `admission_form_started`, `admission_form_submitted`, `visit_request_submitted`, `volunteer_request_submitted`, `contact_request_submitted`, `donation_checkout_started`, `donation_verified` (aggregate server event), `motion_disabled`. Do not attach names, phone, emails, messages, applicant IDs, free text, payment refs or query strings. Avoid analytics entirely until policy approved; core functionality cannot depend on tracking. No session replay/marketing pixels on sensitive pages.
