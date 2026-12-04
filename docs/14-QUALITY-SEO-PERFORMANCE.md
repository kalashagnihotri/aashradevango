# Quality, accessibility, performance and SEO

**Purpose:** Testable acceptance criteria, not claims of existing compliance. Apply these to the public website and relevant admin routes. Use real browsers and production-like builds. Document failures, evidence and approved exceptions rather than declaring perfection.

## Quality scorecard and budgets

| Area | Required / target | Evidence |
|---|---|---|
| Accessibility | WCAG 2.2 AA target, no known critical accessibility defect; manual verification required | Axe scan + manual keyboard, screen reader, zoom and contrast results |
| Real-user performance | LCP <=2.5s, INP <=200ms, CLS <=0.1 at p75, separately for mobile and desktop when enough data exists | Privacy-reviewed field monitoring; before traffic, lab proxy only |
| Initial public JS | Aim <=180 KiB compressed first-load route JS including framework; no admin, checkout or 3D in initial public bundle | Production bundle report and cold network waterfall per route |
| First viewport | Aim <=650 KiB total transferred on representative mobile page, hero image <=250 KiB, fonts <=100 KiB combined | Cold cache mobile waterfall; responsive variants |
| Optional 3D | Separate lazy chunk <=350 KB compressed, scene assets <=800 KB compressed; no 3D requests when disabled, on static routes or reduced-motion fallback | See 07; network/profiler, low-end device and route transition tests |
| Stability | No broken route, hydration error, uncaught exception, leaked animation loop, overflow or form data loss on expected interactions | Browser traces, logs, screenshots, regression tests |
| Trust | No unverified facility claim, fabricated resident photo/testimonial, fake impact number, unapproved tax/donation claim | Content owner checks every published page |
| Security | No unresolved critical/high security release issue; approved safeguards and launch gates | 13 checklist, abuse cases, secret scans and role tests |

These byte budgets are engineering targets, not universal standards. Count compressed bytes consistently (record Brotli/gzip and whether cached). If baseline framework cannot fit, diagnose duplicated dependencies, client/server boundaries and fonts first; document measured revised cap, owner sign-off and effect on actual users. Do not pad bundles to the maximum. Never claim real INP or WCAG conformance from Lighthouse alone. Use repeat cold-load samples on a throttled mobile profile and record browser, viewport, build, connection, device and median/variation. Assess long tasks and interaction delay; use field data after launch.

## Accessibility checklist

- Semantic landmarks, one contextual H1, logical headings, descriptive links, skip link, native inputs and buttons; correct accessible names and language `en`. No custom div-based links or clickable cards with nested invalid interactions.
- Tab order matches reading order; visible high-contrast focus never hidden by sticky header; dialogs trap/restore focus and close via Escape; keyboard works for menus, carousels (if used), editor, previews and form steps. Nothing requires hover, pointer precision, drag alone, color alone or sound.
- WCAG normal text >=4.5:1, large text >=3:1, non-text UI where applicable >=3:1. Validate actual computed colors, including gold accents, disabled/control states, hover, image overlays, focus rings and theme overrides. Decorative low-contrast gold is not informational. Aim >=7:1 for key body text where practical.
- Use 44x44 CSS px as a project minimum target for principal controls (more generous than WCAG 2.2 AA's 24x24 minimum criterion with exceptions). Readable public text 17–19px or fluid equivalents, comfortable line height and line length. Text resizing 200% and reflow at 320 CSS px; no forced horizontal scrolling for normal content. Test custom text spacing.
- Alternative text describes purpose; decorative imagery has empty alt. Captions/transcripts for meaningful video/audio. No information solely on a canvas. Respect reduced motion, optional manual motion off; no unexpected autoplay, flashing, scroll hijack or required parallax. Controls and navigation remain available without animation/JS enhancement.
- Forms have persistent labels, clear required/optional indicators, autocomplete where appropriate, instructions, associated field errors, summary on failure, focus on first invalid input or summary, live announcement of status, data preservation for recoverable failure and explicit success confirmation. Never require users to solve visual CAPTCHAs without accessible alternatives.
- Manual assistive tech: NVDA+Firefox or Chrome on Windows if available, VoiceOver+Safari on macOS/iOS, TalkBack+Chrome on Android. Record unavailable platforms as gaps; recruit representative users (including older adults) before claiming usability. Do not simulate aging as a substitute for actual testing.
- Admin editor: keyboard reorder alternative, accessible validation, destructive confirmations, save state, preview breakpoints and meaningful error messages. Contrast checker blocks inaccessible publication; manual review for image overlays and unusual layouts.

## Browser and responsive matrix

| Profile | Required checks |
|---|---|
| 320x568, 360x800 | Reflow, navigation, forms, clipping, oversized strings, 200% text |
| 390x844 / 430x932 | Mobile hero crops, full journeys, touch targets, keyboard on form, reduced motion |
| 768x1024 and 1024x768 | Editorial grids, portrait/landscape, admin editor usability |
| 1280x800 and 1440x900 | Primary design approval, nav, footer, motion scene, scroll rhythms |
| 1920x1080 and 2560x1440 | Controlled text widths, media quality, scene scaling |
| Actual lower-end Android + iOS Safari | Mobile input, back navigation, fallback, images, native scrolling, device GPU behavior |
| Chromium, Firefox, WebKit | Playwright cross-engine regression; use real Safari where practical, not just WebKit emulation |

For admin, support desktop-first editing from 1024px with usable smaller layouts for essential actions; public website must work at all sizes. No fake responsive claims from viewport emulation alone. Test empty, typical, maximum-length and missing media data. Test slow connection, image failure, JS failure (informational routes remain useful), disconnected submission, error/maintenance mode, route changes, refresh, browser back and direct deep links.

## Visual QA and acceptance

Save screenshots of desktop/mobile static concept at G2 and later milestones in a local ignored or approved evidence location. Compare intentional changes to approved reference; never blindly bless screenshot diffs. Review typography, alignment, whitespace, image crops/focal point, brand distinctiveness, reading order, action visibility, responsive composition and accessibility. Inspect complete pages, not only hero. Score each area 0 (broken), 1 (needs revision), 2 (acceptable), 3 (excellent); no 0/1 at approval, aim 3 for homepage art direction. Human owner sign-off is mandatory at G2/G5. At release, test every public page and admin module; no generic skeleton screens, sample logos, placeholder numbers, lorem ipsum, unfinished empty states or developer debug UI on public routes. Real-browser screenshot review with Playwright; use Impeccable as focused critique and web-design-guidelines as audit. Use animation review/removal only on changed motion.

## SEO, discoverability and share

- Server-render meaningful content and metadata for published pages, clean human slugs, title and description from validated CMS, canonical URL, OG/Twitter images, indexable text and internal links, correct status codes, sitemap XML containing only allowed public published pages, robots rules and noindex for staging, drafts, previews, admin, checkout/status pages and private records. Robots is not access control. Never include sensitive data in URLs, metadata or JSON-LD.
- Organization structured data only with verified legal/public name, approved logo, actual URL and verified contact/address. Do not imply accreditation, active care provision, opening hours, rating, availability, registration or tax status without evidence. Choose schema types consistent with real organization; no invented reviews or misleading rich results. Breadcrumbs where useful. If local business listing/Google Business Profile is pursued, verify eligibility and address with owner first.
- Preserve URLs on publish; support reviewed 301 redirects, disallow loops, internal redirects only by default. Useful 404 and error pages. Ensure social preview imagery is approved. Validate rendered metadata, canonical and sitemap after publish/rollback. Submit sitemap only after approved production launch; use Search Console with authorized owner.
- Analytics minimum: page view and event codes only, feature availability, anonymous journey conversion, not fields, names, medical details or payment identifiers. Opt out/consent as legally needed; no tracking on admin/private pages or unnecessary third-party pixels. Never treat analytics IDs as authorization. KPIs and privacy rules in 01 and 13.

## Test strategy and release matrix

| Layer | Examples |
|---|---|
| Unit | token validation, URL/alt/length rules, conditional feature labels, money minor units, transition guards, signature/normalization helpers |
| Integration | PostgreSQL migrations, scoped roles and overrideAccess, publish pointer/rollback transaction, draft leak, media visibility, all gate combinations, rate limiting, outbox retry, webhook deduplication/idempotency |
| Public E2E | landing and every route, menu/key focus, form field states, gate closed/opens after admin approval, duplicate submit and network interruption, no false success, metadata/404 |
| Admin E2E | invitation/login/MFA, unauthorized roles, editor save/validation, page ordering, media, preview before publication, publish and rollback, case assignment/status, export scope/audit |
| Payments sandbox | order mismatch, webhook signature rejection/replay/out-of-order, pending vs verified paid, capture/refund/recurrence/cancel and reconciliation; no real charge |
| Visual / motion | screenshots per approved matrix, reduced motion, 3D fallback, no GPU/RAF leak over 10 route changes, admin theme extremes |
| Ops | backup restore to isolated environment, migration rehearsals, rollback without reopening gates, outage and emergency kill-switch drill |

Test with synthetic data only. Persist automated regression tests and compact evidence links, not enormous logs. Each milestone must report actual commands/results, screenshots where applicable, skipped checks and reasons. Block launch for failed critical journeys, security/financial errors, unverified operational claims or inaccessible key flows. Legal and operational approval gates in 00/13/17 remain independent of passing tests.
