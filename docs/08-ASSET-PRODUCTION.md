# Graphic design and asset production plan

Owner has access to ChatGPT and Nano Banana Pro. Generate only conceptual/design assets now; collect real imagery and releases as operations develop. The selected logo is included as a reference, not to be recreated by AI. This package contains no generated replacement photos, 3D model or website mockup; the inventory and prompts define production work.

## Asset taxonomy and approvals

`verified-photo` (actual subject/location, permission), `licensed-illustrative-photo` (license, not actual foundation), `ai-concept` (generated, labeled if realistic or facility-related), `brand-vector`, `icon`, `decorative-texture`, `scene-model`, `scene-poster`, `document-public`. Each has stable slug, owner, creator/tool, date, version, source/license, consent/approval status, intended uses, alt/caption, focal point, original dimensions, variants, public/private classification and withdrawal status. Consent evidence remains private. The actual resident/staff consent must be freely given and revocable via approved workflow, not a blanket checkbox. Never use an identifiable real person in a generated or altered image without appropriate rights/permission. No personal data or private documents in prompts.

## Inventory (initial targets; not commitments to false facilities)

| ID | Asset / placement | Master and delivery | Status / notes |
|---|---|---|---|
| B01 | Selected logo reference | Existing WebP included | Owner-selected, not vector |
| B02 | Primary stacked and horizontal lockups | SVG + transparent PNG 2×; mono SVG | Vector trace/rebuild and approval required |
| B03 | Emblem-only favicon/social avatar | SVG/PNG 16,32,48,180,512 | Simplify only with owner approval; small-size review |
| B04 | Contour/threshold motif | Hand-authored SVG, one/two strokes | Derived from logo, do not reproduce full emblem everywhere |
| B05 | Icon family | Consistent line SVGs, licensed icon set | ~12–18 care/function icons; no custom icons for every nav item |
| B06 | Neutral paper/cloth texture | Tiny seamless WebP or CSS/static SVG; <=30 KB | Very subtle or omit; not behind text if contrast harmed |
| H01 | Homepage hero portrait/environment | 1600–2400px master, 4:5 and 5:4 crops; AVIF/WebP 480/768/1200/1600 | Real image preferred; illustrative concept with label if not real |
| H02 | Regional context | 16:9 master, 768/1200/1920 | Actual regional licensed photo or clearly stylized illustration; no false facility pin |
| H03 | Human connection detail | 4:5, 768/1200 | Approved consent or labeled conceptual image |
| H04 | Care category imagery | 4:3, 1 per priority category, optional | Only verified facility photographs or labeled illustrations, hide missing items |
| H05 | Shelter scene poster | 4:5 + wide 16:10, <=200 KB delivered | Exact still matching optional 3D scene, symbolic not architectural |
| H06 | 3D scene | GLB or procedural geometry, compressed textures + source authoring files | Only after approved prototype; budget in 07 |
| H07 | Life/gallery media | 6–10 verified images eventually; mixed ratios | Start with fewer approved items, not filler images |
| A01 | About/mission photograph or illustration | 4:5, 768/1200 | Do not generate founders/residents as real |
| V01 | Visit photo/map thumbnail | Actual verified location, 4:3 | No generated building presented as a real visit destination |
| S01 | Support/volunteer media | 4:3 or 3:2 | Authentic contribution story, no exploitative imagery |
| OG01 | Social sharing default | 1200×630 PNG/JPEG or generated layout | Logo, tagline, natural background, no invented statistics |
| D01 | Registration/reports | Approved accessible PDF/HTML summary | Redacted public docs only; separate private originals |

Deliver responsive variants, explicit width/height, art-directed crops with mobile focal point, and optimized formats plus appropriate fallback. No full-resolution PNG photographs in public site. Original private files and releases separate from CDN. Do not store generated UI text embedded in images as primary content. Alt text describes content/purpose, caption explains provenance where necessary; decorative motifs alt empty.

## Image generation prompts — reusable production briefs

Use the approved logo as reference only for emblem/color direction when making brand assets, never ask model to redesign it. Generate one image per task for consistent quality; compare with palette, actual content and target crop. These prompts are for illustrative/concept work. If imagery could be interpreted as documentary evidence, label it prominently and do not use it in “actual residents/facilities” slots.

### P01 — Hero concept, human warmth (illustrative)

> Create an understated editorial photographic-style illustration for the mission of a charitable elder-care foundation in the lower Himalayan foothills of Himachal Pradesh, India. A dignified fictional older Indian person seated near a simple open doorway in warm natural morning light, relaxed and self-possessed, modest everyday clothing, subtle regional stone/wood materials and plants, human scale, quiet hope, candid composition rather than an advertisement. Subject on the right half of the frame, enough breathing space around them for responsive crop; no text, no logo, no hospital equipment, no exaggerated luxury, no artificial smiles, no religious exclusivity. Muted forest greens, natural ivory, earth tones; realistic detail, restrained color grading, avoid skin smoothing and heavy bokeh. Vertical 4:5 editorial composition. This is an illustration of a vision, not an actual resident or site.

### P02 — Place context (prefer actual licensed regional photography)

> Create a stylized editorial landscape illustration inspired by the rolling lower Himalayan foothills around Hamirpur, Himachal Pradesh, not the high snow peaks of a resort destination. Layered green hills, small-scale rural textures, warm daylight, natural haze, grounded and peaceful, subtle contour-like lines and matte paper texture. Wide 16:9 with composition suitable for a secondary website section. No building claimed as the foundation, no roads/geographical landmarks asserted, no text or symbols. Restrained pine/sage/ivory palette. Clearly illustrative rather than photorealistic evidence of a location.

### P03 — Everyday companionship (illustrative)

> Make a dignified editorial illustration of two fictional older Indian adults enjoying tea and conversation in a modest sunlit garden courtyard. Natural expressions and age-appropriate features, everyday clothing, respectful eye-level framing, soft natural shadows, sense of independence and friendship; avoid staged staff uniforms, medical claims, overly sentimental poses, pity or luxurious resort styling. Balanced landscape 3:2, subjects centered safely for mobile crop, no text/logos. Calm earth/green palette. Illustrative concept, not real residents.

### P04 — Proposed living environment (concept architecture)

> Architectural concept visualization of a modest, accessible community living courtyard inspired by lower Himachal vernacular architecture. Human-scale stone and timber, shaded seating, step-free-looking circulation as a conceptual aspiration, simple garden, natural daylight, warm neutral materials, practical welcoming atmosphere rather than luxury property marketing. Do not imply verified dimensions, building plans, code compliance or an existing facility. No branding text, no people required. 4:3 editorial composition. Label as concept in website, not as construction evidence.

### P05 — Signature 3D scene art direction/poster

> Create a refined sculptural illustration on a warm ivory or deep pine background: three layered cut-paper/wood contours evoking low Himalayan hills, one simple open doorway silhouette, a restrained leaf branch referencing the selected Aashrayalaya emblem, warm soft light from the opening. Matte natural materials, visible depth, minimal geometry, calm architectural composition, no photoreal building, no literal people, no text or logo repetition, no gold metallic effects or excessive ornament. Orthographic-like view, 4:5 and a matching wide crop. Concept of shelter and belonging, not actual premises. This serves as a visual target for a lightweight real-time Three.js scene and its static fallback.

### P06 — Illustration and icon system

> A coherent family of simple line illustrations for an inclusive elderly-care foundation: home, meal, companionship, mobility support, garden, reading, visit, volunteer and care coordination. Restrained soft geometric/organic shapes, consistent stroke width and optical scale, pine green monochrome with optional muted sage, readable at small sizes, no words, no medical cross or generic charity hand-heart clichés, no detailed shaded 3D. Design as vector-friendly forms; each icon must be independently recognizable. Use no icon alone for critical information.

## Production workflow and acceptance

1. Prepare image brief from actual section/copy, exact aspect ratios and provenance. Generate concept or source licensed real photo; no unapproved scraping. Preserve original and record rights/tool/version. Review at actual size and mobile crop, correct artifacts/anatomy, ensure age representation respectful. Reject synthetic-looking stock clichés and inaccurate mountain/facility imagery.
2. Owner/editor approves brand consistency, truthfulness and usage. If real person/facility, confirm consent/location. Provide written alt/caption and publication label; set concept assets to correct provenance. Store originals and approved exports separately. Process image metadata to remove unnecessary GPS/private EXIF; retain credits in metadata, not personal data.
3. Optimize crop/format and variants; confirm LCP hero is not lazy-loaded, other images lazy where appropriate, no missing assets at 320/390/768/1024/1440. Use exact size budgets from 14. Do not use remote image service at runtime without privacy/security review.
4. Rebuild selected logo into clean vector manually or by vetted trace then refine. Validate wordmark spelling, no caption/duplicate mark, transparent background, mono legibility, accessibility/contrast and favicon. Trademark/legal check remains owner responsibility. Do not adopt a different logo as part of this plan.
5. Keep asset inventory in CMS (actual metadata) and source/export structure in storage. If permission withdrawn, unpublish references, revoke public URLs where feasible, purge CDN/search and document response; do not simply hide CSS. No private images in public bucket. Asset approvals and publication checks are part of G3/G6.
