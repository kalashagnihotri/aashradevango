# Codex handoff and token-efficient workflow

The owner uses ChatGPT for planning, creative research and discussion, and Codex CLI for scoped implementation. This package intentionally keeps the always-read policy short, with detailed specifications read on demand. The documents are not another skill, and should not be loaded wholesale. Native skill discovery loads metadata; full skill instructions are read when selected. The exact installed local skills and account quota are not independently verified here.

## Owner: integrate the package safely

1. Extract the ZIP into a temporary folder and review `README.md`, `00-DECISIONS.md` and the architecture recommendation in 11.
2. From the project root, inspect git status and compare the supplied `AGENTS.md` with the existing file. Merge rather than blindly replace it. Keep local custom rules, `.agents/skills/`, lockfiles and any existing source. Copy the docs and selected logo reference, resolving path conflicts deliberately. There is no application code in the package.
3. Approve the baseline or list specific changes; choose M1.1 read-only inspection. If using Codex in a new repo, start in that directory. Keep normal restricted permissions for ordinary work, approve narrowly scoped package/network operations only when necessary, and inspect third-party commands. Do not permanently disable security controls or paste secrets into prompts.
4. Review each milestone report and explicitly approve the next named task. Preserve owner design approval in the decision register. Use git checkpoints with small meaningful commits when authorized.

## First prompt — paste into Codex CLI

```text
This is AASHRAYALAYA SEVA FOUNDATION. We are still in planning.
Read AGENTS.md (preserve existing local rules), docs/00-DECISIONS.md,
docs/18-STATUS.md, and only M1.1 in docs/15-IMPLEMENTATION-PLAN.md.
Perform read-only M1.1 inspection. Check repository state, installed skill
metadata, runtime/package-manager availability, and the compatibility of
the proposed Next.js + Payload + PostgreSQL stack in docs/11-ARCHITECTURE.md.
Consult official docs only as necessary. Do not read all skills or all plans.
Do not scaffold, install dependencies, alter source files, or deploy.
Report candidate versions, blockers, exact next commands, and choices requiring
my approval. Keep the report concise. Stop before M1.2.
```

If owner has not yet approved G0, this is a pre-approval feasibility check only. Do not treat sending this prompt as authority to change application code. If local metadata or network access is unavailable, report that limitation and do not hallucinate installed skill names or versions.

## Prompt template for implementation (after approval)

```text
I approve [task ID] only, within the agreed milestone.
Read AGENTS.md and docs/18-STATUS.md. Read only the acceptance criteria in
15 and these domain specs: [file names / sections]. Inspect relevant code.
Choose the smallest sufficient skill set using its local metadata.
Implement the smallest complete slice, then run targeted tests and inspect
actual screenshots if UI is involved. Preserve existing functionality and
security boundaries. Do not introduce new architecture without approval.
Use fake data. No live donations, real submissions or production deployment.
Report changed files, tests/evidence, failures/limitations and next task.
Update the short status checkpoint and record approved decision changes.
Stop at the boundary of the approved task.
```

## Routing by task

| Task | Documents (in addition to always-on rules and current checkpoint) | Likely relevant skills (verify actual names) |
|---|---|---|
| M1 stack spike | 11, selected 12, 13 access rules, 15 M1 | React best practices only if solving React-specific issue |
| M2 logo/visual direction | 03, 05, 08; relevant source sections of 02 only | frontend-design; taste only as alternative; impeccable at review |
| M3 CMS/editor | 09, 11, 12, 13, relevant 03 | ui-ux-pro-max or shadcn when customizing UI; no design skill for data contracts |
| M4 public page | relevant route in 04 and 06; 03, existing components | frontend-design if needed; browser verification |
| M5 form/case | relevant module in 10/12, 13, 09 | no creative skill for server; targeted admin/form skill |
| M6 motion | 07, 05 target section, 14 budgets | relevant GSAP skill; cinematic or threejs for appropriate task; review-animations at review |
| M7 donation | 10 payment section, 12, 13 | no creative skill by default; provider official docs |
| M8/M9 QA/launch | 14, 17, 13, 00 gates | playwright-cli; web-design-guidelines; targeted review, not entire stack |

The installed set is a toolbox, not a compulsory checklist. Do not invoke frontend-design and Taste as co-equal instructions; project requirements override conflicting design opinions. The optional Three.js continuous scroll-world skill is unnecessary for the approved single-scene scope unless owner changes it. Do not use a design skill for every CRUD endpoint. Use manual review skills explicitly when their metadata requires it. Inspect the local entrypoint before relying on it; if missing, use official documentation or report it, do not install another collection without approval.

## Context and model discipline

- At session start, read short AGENTS and checkpoint; retrieve only task-specific section headings or ranges. Avoid whole-repo scans after relevant paths known. Never read all 19 specifications or all 18 full skill instructions by default. Do not create a long master router skill; the table already covers selection. Keep default native skill metadata budget unless evidence supports a change.
- Use a single focused session per milestone or task group with stable context. Start a new session when context is no longer relevant; compact only as needed. Commit or checkpoint decisions before switching; reference files rather than re-pasting full plans. Do not ask agent to reconstruct requirements each time.
- Choose reasoning effort proportionate to the task: stronger reasoning for authorization/payment/schema/complex motion, ordinary for routine styling or CRUD. Choose available models from actual CLI menu; do not assume plan-specific model access. Check `/status` (and workspace usage UI if available) for real remaining limits. No token estimate here is a guaranteed allowance.
- Keep test output concise; inspect failing lines rather than dump logs. Run relevant tests during edits and full checks at milestone gates; never skip necessary security checks to save tokens. One screenshot review for a coherent set of changes, not repeated after every trivial edit. Reuse evidence only if relevant files/configuration unchanged.
- Ask for a small patch/diff and explicit acceptance criteria instead of an open-ended "make everything beautiful" prompt. If quality misses, specify concrete issues and target components. Keep research and alternative art direction in ChatGPT; copy final decisions back into docs.
- Avoid spawning multiple independent agents to read same files or duplicate research. Parallel work only for genuinely independent tasks and clear ownership; reconcile shared interfaces centrally.

## Report template (short)

```text
Task: Mx.y | Scope approved: ...
Result: complete / partial / blocked
Changed: ...
Verification: actual commands, result; screenshots/trace path if applicable
Not tested / known issue: ...
Decision changes: none or IDs
Next: ... (requires approval)
```

The checkpoint 18 should remain small and factual. Do not paste complete logs, duplicate entire specs, or include private records. If the user requests a new requirement, amend the affected domain spec and decision register before implementation; don't silently let docs drift from code.
