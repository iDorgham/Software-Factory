# Product (PRD)

<!-- impeccable:product-schema 1 -->

## Platform

Web (dashboard prototype) + repository workflow kit (docs, skills, agents, automation templates).

## Problem

Software work gets fragmented across chat, plans, issues, PRs, CI, and release steps. The owner loses track of what is ready, what is blocked, what needs a decision, and what was actually shipped with evidence.

## Users

- **Primary:** Software Factory owner (product/engineering lead) who needs visibility and control.
- **Secondary:** Claude (planner/developer/support roles) and Codex (coordinator/reviewer/reconciler) operating through T3 Code with shared repo context.
- **Tertiary:** Contributors following the factory workflow in a pilot repo.

## Product purpose

Software Factory coordinates software work from a clear request through specification, planning, implementation, review, release, and verification. Success means the owner can follow work and evidence across stages, routine eligible changes can progress under configured policy, and risky/ambiguous cases go to the owner.

## Positioning

A spec-driven, evidence-first workflow kit: versioned plans/tasks, canonical task IDs, linked Linear/GitHub records, and explicit owner boundaries.

## Operating context

- Owner, Claude, and Codex work in T3 Code.
- Claude plans/specs/implements in an isolated worktree and revises the same PR after findings.
- Codex coordinates readiness/publishing/shipping and reviews current PR revisions (reviewer role is separate/read-only).
- Linear holds planning/status; GitHub+CI hold execution/checks; release system holds shipped/verification truth.
- Pilot scope: one project, one repo, one Linear team/project, one eligible task, one authorized verification target.

## Core requirements

| ID | Requirement |
|---|---|
| PRD-01 | A versioned plan/task identifies outcome, scope, dependencies, acceptance criteria, and checks. |
| PRD-02 | Ready tasks can be published to Linear/GitHub with stable task IDs and no duplicates. |
| PRD-03 | Implementation happens on one branch/PR; failures return to the same PR with fresh evidence. |
| PRD-04 | Policy-eligible changes require current evidence and owner-controlled confirmation boundaries. |
| PRD-05 | Shipping requires a release/verification record tied to the task and target. |
| PRD-06 | Dashboard (prototype) shows phases/tasks/decisions/connections/usage states without inventing live data. |
| PRD-07 | The kit exposes clear commands/skills/agents with role boundaries and misuse guards. |
| PRD-08 | Docs provide a comprehensive guide, naming templates, and a fast sample project for onboarding. |

Detailed acceptance criteria live in [docs/design/SPEC.md](docs/design/SPEC.md) and [docs/pilot/ACCEPTANCE-MATRIX.md](docs/pilot/ACCEPTANCE-MATRIX.md).

## Capabilities and components

### Workflow phases
- Plan and prepare
- Development loop
- Approve by policy
- Ship and verify

### Claude subagents (`.claude/agents`)
- `factory-planner` — spec/design/plan/task authoring.
- `factory-developer` — implementation on assigned branch.
- `factory-discovery` — codebase discovery before planning.
- `factory-facilitator` — plain-language meeting/brainstorm facilitation.
- `factory-docs` — documentation updates/drift checks.
- `factory-security` — secrets/permissions/branch-protection scans.
- `factory-triage` — issue triage and routing.
- `factory-verify` — isolated test/build verification.

### Codex agents (`.codex/agents`)
- `factory-coordinator` — readiness, publish, ship, sync follow-through (authorized writes only).
- `factory-reconciler` — read-only diagnosis of record drift/duplicates/conflicts.
- `factory-reviewer` — read-only PR evidence review; no merge/approve/decision publish.

### Shared skills (`.agents/skills`)
- Claude-owned: `factory-meeting`, `factory-discover`, `factory-plan`, `factory-develop`, `factory-docs`, `factory-security`, `factory-prompt-engineering`.
- Codex-owned: `factory-onboard`, `factory-coordinate`, `factory-publish`, `factory-reconcile`, `factory-review`, `factory-ship`.

### Claude skill entry points (`.claude/skills`)
- `factory-develop`, `factory-discover`, `factory-docs`, `factory-meeting`, `factory-plan`, `factory-prompt-engineering`, `factory-security`.
- Retired entry points (kept as notices): `coordinate`, `publish`, `ship`, `review` in `.claude/retired-skills/`.

### Slash commands / command intents (`.claude/commands`)
- `/factory-dev` — implement ready task (Claude developer).
- `/factory-build` — build/fix/polish/maintain ready task (Claude developer).
- `/factory-check` — local self-check; not official review.
- `/factory-git` — git actions with role boundaries.
- `/factory-review` — route to Codex reviewer (reviewer-only evidence record).
- `/factory-ship` — authorized merge/release tracking (Codex coordinator).
- `/factory-status` — status/blockers/checks/options.
- `/factory-sync` — drift report; repairs routed.
- `/factory-help` — repo-grounded help.

Skill-name intents (no slash command file): `factory-meeting`, `factory-plan`, `factory-discover`, `factory-docs`, `factory-security`, `factory-onboard`, `factory-coordinate`, `factory-publish`, `factory-reconcile`.

### Dashboard prototype
- Local React/Vite app in `apps/dashboard/`.
- Synthetic data only; no live Linear/GitHub/T3 connections.
- Approve/reject are preview-only.
- English + Egyptian Arabic (RTL) support.

## Recent improvements (this kit)

- Comprehensive sectioned guide added in `docs/guide/` (overview, roles/workflow, commands/skills, dashboard, setup, sample project, automation/evidence, naming conventions).
- Fast sample project added: "Release Notes Page" (`docs/guide/06-sample-project.md`).
- File/folder naming templates documented (`docs/guide/08-file-naming-and-folders.md`).
- Legacy loose guides consolidated into guide pointers to reduce duplication while preserving links.
- README/command cheat sheet updated for accurate command/skill/agent inventory and boundaries.
- Kit integrity check (`node scripts/check-kit.mjs`) used to validate links/anchors/pointers.

## Constraints and safety

- Plans/task files are versioned in Git.
- Approval, merge, deployment, and release verification are distinct steps.
- Dashboard is local prototype with synthetic data; no live connections or real approval writes.
- Automation is report-only until configured and proven with evidence.
- No secrets in repo files or browser code.
- Owner controls permissions and final product/risk decisions.

## Evidence on hand

- Product spec/workflow/design docs in `docs/`.
- Pilot tasks and acceptance matrix in `docs/pilot/`.
- Decision-check logic and tests in `docs/automation/action/`.
- Local dashboard prototype in `apps/dashboard/`.
- No real production integration/customer proof is claimed by the prototype.

## Product principles

- Keep handoffs tied to versioned scope, task ID, and source records.
- Base claims on current evidence from authoritative systems.
- Route risky/ambiguous/inconclusive decisions to the owner.
- Keep approval, merge, deployment, and verification distinct.
- Make synthetic/unavailable data explicit.

## Accessibility & inclusion

- Dashboard supports English and Egyptian Arabic (RTL).
- Key flows should remain keyboard-usable and respect reduced-motion preferences.
