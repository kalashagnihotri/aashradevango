# Implementation checkpoint

4 December 2026. The owner authorized M1–M9 for local development and synthetic testing. The original planning package, selected logo and installed skills remain in Git. See the dated decision register for the authorization and open launch gates.

The public demo and role-scoped staff workspace are integrated with a loopback PostgreSQL database. Release 2 uses the supplied asset pack in the homepage and other editorial imagery. The CMS, five intake queues, audit history, Shelter scene and domestic giving simulator are implemented. Owner visual review and approval of actual facility details, real intake and payments remain pending.

## Delegation

- Antigravity 1.5.23 authenticated Gemini 4 Hydrogen and passed a noninteractive check. QA-01 reviewed the intake, payments and accessibility acceptance criteria in an isolated worktree. The test matrix informed the final verification.
- CMS-03, OPS-05 and CONTENT-04 delivered independent changes in isolated Git worktrees. QA-08 supplied browser checks and financial tests. Integrated changes were reviewed and exercised on the local stack.

## Verified local demonstration

The optimized build serves the website on http://127.0.0.1:3000 and staff workspace on http://127.0.0.1:3000/admin. Type checks, lint, 18 automated tests and 98 Chromium checks passed. Screenshots, lab timings and remaining release work are recorded in [the implementation report](20-IMPLEMENTATION-REPORT.md).

## Editorial design and motion pass

Read the complete planning set and implemented the remaining homepage storyboard and design-system controls. Local release 4 includes the offset life gallery, admissions guide, participation, transparency and closing chapters. The Shelter follows the three scroll beats. The persistent motion option and missing-WebGL fallback were verified. The optimized build, 18 automated tests and 100 browser checks passed. See [the storyboard report and evidence](20-IMPLEMENTATION-REPORT.md#storyboard-implementation--4-december-2026).

## Homepage visual review

- Captured the current homepage directly from revision 4 at desktop and mobile widths. Threshold and Courtyard are separate, local-demo-only previews. The existing public pages, CMS and intake systems remain in service.
- DR-A1 and DR-A2 used the Antigravity CLI with Gemini 4 Hydrogen for independent critiques of the baseline and both concepts. Findings informed the mobile chapter menu, caption placement and link hierarchy. DR-B1 reviewed accessibility and fallback behaviour from the isolated preview source and browser evidence.
- Browser captures, responsive and motion checks, artwork briefs and preview links are in [the homepage visual review](design-review/README.md). Awaiting owner selection before extending a design.

## Photographic motion study

Through the Door at `/design/journey` uses native-scroll chapters, a moving portrait aperture, unfolding petals, an image-only Shelter chapter and a touch/keyboard collage. Removed the exterior rendering implementations from the public site and preview routes. The active CMS release still provides the current homepage content and approved image.

MOTION-02 used Antigravity for the bounded progress component. MOTION-03 reviewed rendered desktop and mobile chapter frames. [The photographic motion review](motion-review/README.md) contains the preview, captures and verification.

### Through the Door motion refinement

VARIETY-01 used Antigravity to review the original rendered frames and timeline. The preview now uses a pinned opening, a one-time bloom, layered landscape parallax, a gallery driven by direct selection and a contour line drawing. The updated browser checks, frames and screen recording are linked in [the motion review](motion-review/README.md).

### Advanced motion atlas

Copied the supplied atlas and installed the official `gsap-plugins` skill locally. The local lab and integrated Journey preview now exercise a botanical rift, a symbolic Three.js threshold crossing, selectable care illustrations and an evolving photo collage with reversible detail expansion. ATLAS-01 contributed ridge geometry through Antigravity. ATLAS-02 reviewed rendered intermediate states. See [the atlas review](atlas-review/README.md) for the demo references, before and after captures, verification and remaining image needs.

## Cinematic V2 independent project · 5 December 2026

The public root now serves the approved Cinematic V2 homepage with local photographs, native-scroll handoffs and a static reading layout. The original Payload release store, staff workspace, intake, migrations and synthetic giving were exercised against a separate loopback database. The root reads published motion settings and available information pages. The eight chapters and photo crops remain editable in source. The experimental Shelter uses a still photograph.

The production build, type checks, lint, 23 automated tests and Chromium checks passed. See [Cinematic verification](../cinematic-homepage/docs/QA.md) and [integration notes](../CINEMATIC-MIGRATION.md).

## Configurable homepage photo cards

The Website settings now control the count and ordered content of the homepage cards. The collage and reel adapt to the published list. Visible cards and the final postcard open a photo dialog during scrolling and in the static layout. The staff dashboard links to a private preview.

The application build, type checks and lint passed, along with 18 PostgreSQL tests and six Cinematic tests. Chromium verified the default homepage at five viewport sizes and the 0, 1, 5 and 8 card layouts at desktop and mobile widths. The CMS checks verified private preview, publication and rollback to pre-gallery releases.

## Media crop preview and reel selection

The Media Library previews unsaved photos and saved assets in the collage, reel and expanded frames. The preview shares the homepage crop geometry and updates with the asset’s focal point, screen and preview card count. The reel carries the card under the pointer at the start of expansion into the following scene and keeps that selection on reverse scroll.

The build, type checks, lint and seven Cinematic tests passed. Chromium verified the five homepage viewport sizes, two distinct hover selections and an actual Media Library upload with a saved focal point and a decoded preview after saving.

## Staff website editor and device previews

The staff dashboard shows the edit, review and publish workflow. Website settings and page editing use focused tabs. The homepage card layout updates its thumbnails, order and visibility during editing. The private saved homepage opens in a device preview with chapter shortcuts. Media Library includes a source-photo focal point picker and phone, tablet and desktop crop previews.

Production build, type checks, lint and 25 automated tests passed. Chromium checked the phone-layout editor, local image selection and focal point persistence, draft settings saved through the editor, and the saved homepage at real device widths.

## Staff appearance

Staff sign-in, dashboard, editor, media previews and device controls use the foundation's light palette and logo. Primary actions are forest green, with text labels for draft and publication states and visible keyboard focus.

Production build, type checks, lint and 25 automated tests passed. Chromium checked the light interface with a dark browser preference, keyboard focus, desktop and phone layouts, and the existing upload and homepage preview flows. The main text, controls and focus colors meet the contrast targets in the design system.

## Staff theme switch and setting previews

Staff can switch admin themes from the toolbar or sign-in. Website settings now preview homepage card pop-up text, navigation and footer content, logo, and interior-page appearance before saving. Color controls show the hex value and an editable swatch. Appearance includes live contrast checks, a motion example and collapsible settings groups. Page address and search includes an example search result.

Production build, type checks, lint and 25 automated tests passed. Chromium verified theme persistence, accessible focus and phone layout, card-count input and saving, dynamic footer and search previews, synchronized color controls, low-contrast feedback, and the existing private homepage and Media Library previews.

## Aashrayalaya Studio · 5 December 2026

The local review branch adds visual homepage and interior-page editors, draft autosave and conflict detection, device-specific previews, a reel transition timeline, Media Library usage and publication checks, a real appearance preview and a role-scoped synthetic intake inbox. The [Studio checkpoint](22-STUDIO-IMPLEMENTATION.md) records workflows, technical decisions, verification and outstanding scope.

### Studio production rollout · 5 December 2026

The Aashrayalaya Studio build from commit `f854188` is live at [aashradevango.vercel.app](https://aashradevango.vercel.app/). The source and deployment fix are on `studio/admin-design`. The production build applied the additive `20261205_153600_cinematic_studio` migration. The first candidate revealed that the homepage HTML was left out of the function bundle. The corrected build includes it in the output file trace, and Vercel switched the production domain after the protected candidate passed its checks. The live homepage, information pages, compiled CSS and JavaScript, and all five bundled photographs passed verification.

Live checks verified staff sign-in, both Studio editors, the private cinematic preview, and the draft and media APIs. Guests were denied access to the private preview and draft API.

## Public interior pages

The 27 interior pages now use four recommended layouts. Story pages feature photography and wider editorial sections. Guides make availability notes and steps easier to find. Directories give galleries, links and FAQs a regular reading rhythm. Documents use a narrower reading column and links to their sections.

In **Studio → Interior pages**, select the page header and open **Layout** to change the layout, header image placement and section links. Use **Advanced** for the breadcrumb label and search description and **Media** for a photo’s placement crop. The live preview uses the public renderer. In **Website settings → Navigation & footer**, editors can adjust the interior menus and preview the header button’s label, destination and visibility. Saved drafts go through the existing review and publish flow.

The additive `20261205_181500_interior_page_settings` migration extends pages, website settings and their version tables. Existing pages automatically pick up their recommended layout. The interior pages retain the existing branding, photos, content and workflow settings. The approved Cinematic homepage and its navigation are managed separately.

Local verification covered all 27 interior routes at 320, 768 and 1440 pixels, including keyboard navigation, breadcrumbs and section links. Desktop and phone screenshots covered all four layouts. Axe reported zero WCAG violations on seven representative routes at desktop and phone widths. The PostgreSQL suite verified drafts, the additive migration, publication and rollback.

The [Studio specification audit](23-STUDIO-SPEC-AUDIT.md) records the remaining admin work for a later pass.

## Whole-site production review · 6 December 2026

The Vercel alias still serves the earlier Studio build. All 28 public routes responded. The latest interior build passed local responsive route checks. The [production readiness checklist](24-PRODUCTION-READINESS.md) records 13 informational launch gates, five polish tasks and six separate approvals for live features.

## Chapter timing and photo slots · 8 December 2026

The `development` branch extends **Studio → Cinematic homepage**. Each of the eight chapters uses the shared copy and timing inspector. Scroll length is measured in viewport heights and can be reset to its original value. The closing chapter holds the postcard for at least 1.25 screens so the stage stays visible before the footer.

Each of the five photo slots can use any bundled photograph or a Media Library image, with its own description, caption and screen-specific crop. The same slot data feeds the draft and published renderers. Default gallery cards follow slot edits; explicitly configured cards keep their own selection and settings. Existing drafts and releases can be read without a migration.

The Vercel `development` preview is visual-only by request. Its branch-scoped Preview configuration keeps it disconnected from the live database, and the homepage uses bundled content and sample closing settings. Payload editing, approval and release verification use the isolated local database.

Local verification passed the production build, lint, application tests, cinematic unit tests, Studio browser checks and the cinematic browser suite. The preview saved and rendered edited scene timing and photo metadata, exercised all eight chapters in both directions, and preserved the prior release through draft changes and rollback. The cinematic suite checked five animated viewport sizes, mobile Explore navigation, reduced motion, keyboard focus, 320-pixel and no-JavaScript fallbacks, and gallery layouts with up to eight cards.

## Staff workspace and chapter inspector · 9 December 2026

The staff dashboard puts website editing, the saved homepage preview and publication first. Staff can expand Foundation management and All admin tools when they need them. Access still follows the signed-in role. The cinematic inspector keeps chapter text open initially and groups photos, links, headline size and timing under expandable headings. Selecting text or a link in the canvas opens its group and focuses its field. Selecting a gallery card opens its settings.

The seeded loopback demo supports an opt-in administrator session. A manual sign-in route lets staff rehearse other demo roles. Vercel keeps its standard sign-in.

Chromium verified the dashboard at desktop and phone sizes, keyboard controls, direct entry to the local editor and guest API protection. The Studio browser checks exercised the real animation preview, chapter timing, media changes, autosave, publication and rollback against the local demo database.

## Full-site visual preview and loading · 9 December 2026

The Vercel visual preview uses the same bundled site data for the homepage, interior pages and sitemap. The preview deployment explains its purpose at `/admin`. CMS endpoints and private drafts require a CMS-enabled environment. The public information pages give visitors a useful next step when admissions, visits, volunteering, partnerships, enquiries or giving are closed. Missing pages link to the site directory.

Page Studio previews the search title, path and description as editors type. Its inspector becomes interactive when the browser is ready to process edits. The render, release validation and Media Library use the same visible card selection. When a hidden card precedes a limit, the published placements now include the same photos as the reel.

In three fresh 390 × 844 Chromium contexts, the median transfer through load fell from 1,084 KiB to 440 KiB. The desktop median also reached 440 KiB. The first two camera photos still load at startup. The gallery and later chapter photos start when the visitor approaches them. The browser keeps image fallbacks for reduced motion, no JavaScript and a failed motion script. The transfer measurement is a local lab result.

A review of the hosted candidate found that the XML sitemap assumed a configured application origin. The preview now uses its Vercel hostname for sitemap and canonical page URLs. Studio opens with the animation timeline collapsed, and the browser suite verifies that staff can open it and scrub the preview. Interior QA now covers automated accessibility checks for all four layouts and recovery through the missing page.

### Section videos in Page Studio

In a section’s **Media** panel, staff can attach an existing MP4 from the Media Library. The production renderer shows the video, its optional caption and its transcript in the draft canvas. Use Interaction mode to play it. Video choices require a transcript, and the existing approval workflow controls publication.

### Hosted test Studio access

The owner confirmed that the Vercel site is a test deployment and requested access without a password prompt. The configured Vercel test domain opens the Studio with a dedicated synthetic editor account. Visitors can edit shared drafts, open the actual website previews, and publish or restore test website releases. The test workspace hides login and account settings. Staff accounts and private operational records require their existing staff permissions. The visual Preview deployment continues to use bundled content.

### Admin Dashboard

The Dashboard at `/admin` follows section 5 of the admin design specification. It shows changed pages and settings in the saved draft, pending media, authorized intake counts, the published homepage image and release, editing shortcuts, publication review and recent website activity. Draft and publication previews still use the actual website. The hosted test workspace shows website tools and leaves out account controls.

Website traffic appears first on the Dashboard. The 7- and 30-day views use real counts for browsing sessions and page loads, a daily chart, top pages and source categories. Tracking starts on the enabled site's published pages. Visual previews, drafts, admin pages and framed pages are excluded.

### Page visibility

In **Studio → Interior pages**, open a page and use **Hide from website**. The preview marks a hidden draft. Publication review lists the page as Hidden or Shown. After publishing, the public URL and site links follow that setting, while the CMS record and private preview remain available. The homepage stays visible.

Interior photo borders now follow the same box that crops the image. Header, editorial and gallery photos share this treatment at all viewport widths, with captions below their frames. A crop selected in Studio takes precedence over the layout default.

### Landing-site navigation

Explore shows the ordered **Header links** from **Website settings → Navigation & footer**. The landing-site lineup is Home, Donate, Admission form and Request an appointment. Other pages can be kept hidden and edited in Studio. Page visibility and menu changes use the ordinary publication workflow. Giving and intake availability are controlled separately.

### Hosted test forms

The admission and appointment pages guide visitors through sample details, review and confirmation. **Test submissions** in the existing admin lists received examples and opens each reference to show its answers. The hosted donation page uses the payment simulator and provides a test acknowledgement with a downloadable receipt. Studio and visual deployment previews show the same forms without saving submissions.
