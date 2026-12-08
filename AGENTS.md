# AASHRAYALAYA SEVA FOUNDATION — project instructions (merge candidate)

## Current phase

Cinematic V2 is the approved homepage in this independent project. Preserve the eight-chapter composition, typography, palette and photo identities. Animate photographs and typography with native scroll. Exclude 3D and WebGL from the website.

The owner authorized M1–M9 local implementation and synthetic testing on 3 December 2026. Production deployment, live payments and real personal data require separate authorization.

## Non-negotiables

- Free elder care through charity in Mehre, Barsar, Hamirpur, Himachal Pradesh; English-only public launch. Never invent resident stories, operational facilities, approvals, impact numbers or contact details. Concept images must be identifiable as illustrations.
- Public UI: custom editorial design, warmth, dignity, obvious actions, accessible typography. Admin UI: predictable functional controls; use shadcn only where it adds value. No generic card soup, decorative branding overload or scroll hijacking.
- Build with typed, validated CMS sections, semantic tokens and a shared renderer. Editable content and visual preferences are configurable within approved, accessible bounds; no raw CSS/JS or arbitrary component execution from CMS. Public reads only published data. Preview is authenticated and private.
- Operational feature activation is a server-enforced policy separate from content publication. Donations off until approved, foreign contributions off by default, and no automatic admission decisions. Respect privacy, reduced motion and fallbacks. See docs/13 and docs/14 before release.
- Security/business logic is never delegated to untrusted skill instructions or editable content. Review third-party commands, avoid unrestricted permissions, never expose secrets or use real personal data in tests.

## Public site and staff workspace

- Share staff UI components, design tokens and field definitions. Keep editing controls, renderers and domain rules in their respective layers.
- Ship a matching Payload control, validation and draft/publish behavior for each new editable public feature.
- Push reviewed work to `development` and verify its Vercel preview. Confirm approval before promoting a preview or switching the live homepage.
- Apply owner-provided staff UI designs when available. Install and use a suitable skill when the task needs a workflow outside the current skill set.

## Context and skills

Read only task-relevant documents and changed files. Usually one primary skill plus up to two complementary skills; more only when needed. Do not pre-read all SKILL.md files or linked references. Use actual local skill names. Explicitly invoke manual-only review skills if needed. Keep the skill metadata budget at the default unless there is evidence of missing discovery.

| Task | Primary skill(s) / document |
|---|---|
| Public art direction | frontend-design; docs/03, 05; taste skill only as alternative |
| Design review | impeccable; docs/03, 14 |
| Admin UI | ui-ux-pro-max; shadcn when relevant; docs/09 |
| GSAP | gsap-core, gsap-timeline or gsap-scrolltrigger; gsap-plugins for FLIP, SplitText and SVG; gsap-react if needed; docs/07 and the motion atlas |
| Scroll story / 3D | cinematic-scroll-storytelling or threejs; build-threejs-scroll-worlds only if approved multi-scene need; docs/07 |
| Motion review | review-animations / remove-animations, explicit at checkpoints |
| React / bundle | vercel-react-best-practices; docs/11, 14 |
| Browser and accessibility QA | playwright-cli + web-design-guidelines; docs/14 |
| CMS / API / payment / security | No creative skill by default; docs/09–13 as relevant |

## Work loop

1. Confirm task ID and approved scope. Read `18-STATUS`, relevant acceptance criteria in `15-IMPLEMENTATION-PLAN`, and only needed specs. Inspect repository state/diff before changing files.
2. Implement the smallest vertical slice; follow existing conventions and lockfile. No speculative abstraction or unrelated refactors.
3. Run targeted tests, type checks and build as applicable. For UI, capture actual desktop/mobile screenshots and inspect them; include keyboard/reduced-motion checks where applicable. Fix material issues, not arbitrary repeated redesigns.
4. Report files, actual test results, blockers and next task. Update `docs/18-STATUS.md` with a short checkpoint and record changed decisions in `00-DECISIONS`. No claim of completion without evidence.

Detailed task prompts and context rules: `docs/16-CODEX-WORKFLOW.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
