# Product brief and success criteria

## Vision

Aashrayalaya is envisioned as a charitable home for the later chapters of life: a place for dignity, personal choice, companionship and care without a resident fee. The website should explain this mission, provide reliable ways to ask for help, and invite responsible public participation. It must feel thoughtfully designed for this specific place and purpose, not a resort marketing page, hospital portal or donation pressure funnel.

Brand thesis (proposed): **A place to belong.** Supporting line: **Growing old should never mean growing alone.** Both are editable copy. Full legal name remains locked to approved identity records for receipts and notices.

## Audience and jobs to be done

| Audience | Job | Highest-priority reassurance | Design requirement |
|---|---|---|---|
| Elder seeking help | Find out whether a free place is possible and who to speak to | Dignity, no fees, privacy, no digital-only barrier | Readable English, large touch targets, simple phone/contact option once verified |
| Relative/caregiver | Understand scope, safety, eligibility, visit and application | Clear limitations and next step; no guarantee | Structured care/FAQ and transparent process |
| Visitor/local community | Learn location, vision and how to visit | Correct directions and current availability | Visit request and contact, no fabricated location map |
| Donor | Understand mission, legal identity, how funds are used and how to give | Verified financial information and receipt expectations | Clear status, secure checkout only when approved, no guilt or invented amounts |
| Volunteer/partner | See available ways to contribute and requirements | Safeguarding, follow-up, role clarity | Accessible application and explicit consent |
| Foundation staff | Publish content and process requests independently | Safe defaults, workflow, access control and logs | Straightforward CMS, responsive admin, preview and rollback |

## Product boundaries

**Public website:** Home, About, Care & Life, Admissions, Visit, Support, Get Involved, Stories/Updates, Gallery, Transparency, Contact, FAQs and legal pages. Functional forms are gated. Search and filter only where content volume warrants. No public account required. No automatic eligibility scoring, live-chat bot, directory of residents or payment pressure.

**Management platform:** Invite-only staff access. Manage public pages, content, section composition, theme, media, navigation, SEO, form schemas and operational messaging. View/work on assigned admissions, visit, volunteer and contact requests. Handle donations, reconciliations and receipts once enabled. Preview, draft, publish, rollback, audit and safe exports. No custom EHR, nursing rosters, bed management, medical scheduling, clinical notes, resident payroll or ERP. No storing medical reports or government identity images in initial intake.

## Service catalogue (planned possibilities, not operational assertions)

Create CMS seed definitions as unverified/hidden or planned with clearly labeled language. Content owner must verify each before marking available. Each service has title, purpose, scope/limitations, operational state, details, approved illustration/photo, contact action and evidence review date.

| Category | Examples to support in the data model | Verify before public promise |
|---|---|---|
| Residential living | Accessible rooms, bathrooms, common spaces, laundry, personal belongings, housekeeping | Capacity, eligibility, occupancy, accessible facilities |
| Nutrition | Daily meals, hydration, dietary accommodations | Staff, dietary policies and available menus |
| Daily living | Hygiene, mobility, routines and assistance | Level and hours of support |
| Health coordination | Health check-ups, nursing support, medication assistance, hospital referral | Qualified staff, medical service licenses, emergency procedure; distinguish referral from on-site treatment |
| Wellbeing | Companionship, counselling where qualified, reading, recreation, arts | Trained support, schedule, availability |
| Nature and movement | Gardens, accessible paths, gentle exercise, yoga/meditation | Safe access, qualified supervision and choice |
| Rehabilitation | Physiotherapy or mobility support | Qualified providers and confirmed care scope |
| Community and culture | Family visits, intergenerational activities, festivals, voluntary spiritual activities | Inclusive choices and visiting rules |
| Safety and safeguarding | Accessible infrastructure, privacy, emergency plans, feedback/complaints | Written policies and staff readiness |

Do not claim dementia-specific care, palliative care, 24-hour nursing, transport, wheelchair access or emergency response unless specifically verified. Do not use stock/AI people as if they are actual residents or staff.

## Quality and success measures

- A first-time visitor understands the purpose, free-care mission and location from the first screen/intro without scrolling through a cinematic sequence.
- Admissions/interest, visit, contact and support routes are reachable in no more than two meaningful navigation actions from the homepage; links accurately represent availability.
- All primary journeys work using keyboard, mobile touch and reduced motion. Normal text contrast >= 4.5:1; readable at 200% zoom; reflow at 320 CSS px; no action requires WebGL.
- An editor can update a homepage heading/image, adjust a bounded theme token, reorder optional sections, preview at mobile/desktop, and publish without a developer. Unpublished content is never visible publicly. Critical controls cannot be removed through the page editor.
- A staff member can receive, assign, update and close a request with history, no access to unrelated sensitive domains.
- Payment tests show server-verified amounts, idempotent webhook handling, reconciliation and receipt gating. Live funds remain off until approved.
- Measure visits, successful requests and completion rates with privacy-respecting aggregated events (not fabricated impact stats). Initial goals are usability/task completion, not a conversion target without baseline. Review feedback with at least several willing users, including older adults and families, before calling UX validated.

## Definition of project success

A real, maintainable, securely deployed product whose visual craft survives changes made by non-technical staff, whose stories are truthful and whose functional flows do not depend on ornamental effects. The design target is professional agency-level craft, not an award guarantee. See `14-QUALITY-SEO-PERFORMANCE.md` for release tests.
