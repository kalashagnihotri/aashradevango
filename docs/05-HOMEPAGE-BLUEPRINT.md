# Homepage blueprint — A place to belong

**Proposed direction:** human-first editorial, regional atmosphere, one memorable spatial moment. The goal is immediate clarity, followed by an emotional journey. Not a homepage composed of a hero plus repeated feature-card rows. Approve a static concept at G2 before implementing cinematic motion.

## Opening art direction

Choose a real, consented photograph if available; until then use a clearly labeled illustration of a quiet Indian home setting or an editorial conceptual image. A highly recognizable composition: a large off-center headline on a warm canvas and a tall image inset into a doorway-shaped composition. The contour line derived from the selected logo gently leads toward the next section. No gold foil/glow, glass cards, floating badges or meaningless statistics. Keep navigation on a calm solid background. The image supports the story; the mission and CTA do not overlay busy pixels.

### Proposed desktop wireframe (1440 × 900 representative, not fixed dimensions)

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ logo     Our Story  Care & Life  Admissions  Get Involved  Contact   CTA │
├───────────────────────────────────────────────────────────────────────────┤
│ Mehre · Hamirpur · Himachal Pradesh          ┌─────────────────────────┐ │
│                                               │                         │ │
│ A place                                       │     Large editorial     │ │
│ to belong.                                    │     photograph or       │ │
│                                               │     labeled concept     │ │
│ A home envisioned for free elder care,        │                         │ │
│ dignity and companionship.                    │                         │ │
│                                               └─────────────────────────┘ │
│ [Explore admissions]     Discover our purpose        image credit/label   │
│ ───────────────────────   quiet contour line   ────────────────────────── │
├───────────────────────────────────────────────────────────────────────────┤
│ Clear paths: Care & admissions    Visit us    Support our cause            │
└───────────────────────────────────────────────────────────────────────────┘
```

Use a 5/7 or 6/6 editorial split, aligned to the site grid. Main heading max 3–4 natural lines; editorial image around 4:5 or 5:4 depending on concept. Keep the main action above the fold where feasible, not by forcing content to fit a viewport. Use actual short text and a visible mission. If a concept image is mistaken for a current facility, label it in text (not only alt text). Hero is rendered server-side and available immediately; any reveal is decorative, never delays readability or interaction.

### Mobile wireframe (390px representative)

```text
┌──────────────────────────┐
│ compact logo       Menu  │
│ Mehre · Himachal Pradesh │
│ A place                  │
│ to belong.              │
│ Our mission: free elder  │
│ care, dignity and home.  │
│ [Explore admissions]    │
│ Discover our purpose    │
│ ┌──────────────────────┐ │
│ │ portrait / landscape │ │
│ └──────────────────────┘ │
│ concept label if needed │
│ Care & admissions    →  │
│ Visit us             →  │
│ Support our cause    →  │
└──────────────────────────┘
```

Mobile is content-first; avoid fixed-height/pinned intro. Header, focus, large touch actions, native scroll. At 320px wrap words/buttons naturally, stack actions, reduce decorative whitespace, keep readable type. At tablet use a stacked or balanced split based on container. At ultrawide cap text and image composition rather than stretching the headline indefinitely.

## Chapter-by-chapter implementation specification

| ID / CMS block | Narrative and content | Composition | Action / motion |
|---|---|---|---|
| H01 `heroEditorial` | Location, H1, mission line, primary/secondary CTA, image and provenance label | Asymmetric editorial split with one intentional threshold motif; no fake stats | Main CTA determined by admissions gate; 0.6s restrained visual reveal only; title visible from start |
| H02 `pathways` | Three direct ways to engage: explore care/admissions, plan a visit, support | Three aligned text links separated by hairlines; stack mobile | Direct routes; no staggered entrance or icons required |
| H03 `editorialSplit` | Why the foundation exists: free care, seva, dignity | Large natural portrait/detail paired with text; reverse layout from hero | About link; gentle reveal of image, 12px max text offset or static |
| H04 `serviceIndex` | Care envisioned/available: living, nutrition, health coordination, companionship, wellbeing | Numbered editorial list with adjacent single visual; show verified status/limitations; 4–6 items max on home | Care page link; selection via buttons if interactive, no scroll-bound essential info; content static on mobile |
| H05 `shelterStory` | Signature symbolic “The meaning of home” moment | Calm forest section with small 3D scene or still illustration + readable copy alongside; one scene, no site-wide canvas | Optional contained scroll-linked progression; see 07; bypass/disable, no functional controls in canvas |
| H06 `editorialGallery` | Everyday life and atmosphere; real photos when available, concept art otherwise | Asymmetric sequence of 2–3 imagery panels with truthful captions; no auto carousel | Link Life/Gallery; reveal one group, not every picture |
| H07 `admissionGuide` | Three proposed next steps: understand criteria, make enquiry, human follow-up | Large numbered text rows or horizontal steps with accessible reading order | Current gate, clear CTA and contact option; no animated counters |
| H08 `participation` | Donations, volunteers, partners; community makes free care possible | Two editorial panels or one wide text + small image; distinct from care list | Support/Volunteer; do not render checkout if disabled |
| H09 `updatesList` | Latest actual verified news/updates | 1 featured article + 1–2 text entries if enough exist | Only display when published items exist; don't fabricate a news grid |
| H10 `trustDisclosure` | Who we are, registration and transparency, contact and location | Quiet neutral section, document link list and compact contact line; no trust badges absent evidence | Transparency, Contact; verified legal data only |
| H11 `closingInvitation` | A clear final next step and mission line | Dark pine/ivory composition, single contour motif, no forced animation | Admission/contact primary, secondary Support; follow gate |
| H12 `footer` | Legal name, verified contact/location, links, social only if active, privacy and accessibility | Clear columns desktop, stacked on mobile | No empty links, dead icons, misleading live donation CTA |

### Required and optional sections

Required homepage structure: one hero, mission clarity, functional pathways, current status and appropriate contact/next step, footer. H03/H04/H07 can be combined through approved variants but cannot remove mission/accessibility. H05/H06/H08/H09 are optional and re-orderable in allowed slots; H05 may be disabled or moved below the fold. H10 can be compact if information incomplete. The renderer must support absent optional blocks without blank spacing. No CMS edit can hide required policy notices or make inactive operational buttons look active.

## Copy and imagery by state

- **Before operational readiness:** use honest present-tense purpose and future/vision wording. “We are establishing a charitable home in Mehre, Himachal Pradesh, with a commitment to free elder care.” Avoid “our residents enjoy…” or images implying existing residents.
- **After readiness:** publish actual care details, verified photographs, staff/contact and availability; copy can say what is provided only when confirmed. No invented testimonials or metrics.
- **Admissions disabled:** “Learn about our admission plans” -> `/admissions`. If approved interest collection, “Register your interest”. When applications open, “Apply for admission”. The site should never suggest donation improves acceptance.
- **Support disabled:** “Learn how to support our mission” -> `/support`. No live money collection or claims of tax benefits. If approved, allow separate contact/volunteer action.
- **Visit disabled:** link to location/visit policy information, not a fake booking form. Verify full address and coordinates first.

## Design comparison to evaluate at G2

Prepare two static concepts using the same real copy and tokens (not three full implementations):

1. **Editorial threshold (recommended):** off-center serif headline, one strong image, lower contour line. Clear, flexible and recognizable. Human-centered visual thesis.
2. **Landscape opening (alternative):** wide regional landscape as a clearly identified place image, with text on solid neutral panel and image as contextual backdrop, not false facility photography. More cinematic but less direct emotional focus.

Use 1440 and 390 screenshot review for each, plus 320 reflow. Owner selects one. Do not blindly copy reference layouts. After approval, do not iterate on global composition unless evidence or a change request requires it.

## Acceptance criteria

- First-screen/intro clearly communicates location and free-care mission; direct admission and contact paths, no obscured navigation.
- At desktop, mobile, tablet and large text, there is no clipping, horizontal scroll or fake empty frame. Section order is CMS-controlled, no layout depends on hardcoded content length.
- Actual rendered screenshots look like one authored publication: consistent margins, type hierarchy, non-repetitive compositions, no generic AI decoration. All images resolve and are labeled/approved.
- Optional blocks hidden/reordered do not break anchors, animations or headings; editor and public renderer use same data contract.
- No essential content starts hidden waiting for script; 3D/fallback works without delaying LCP or blocking direct actions. All motion-disabled pages remain complete.
