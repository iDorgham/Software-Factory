# Product (PRD)

<!-- impeccable:product-schema 1 -->

## Platform

Web (dashboard prototype) + repository workflow kit (docs, skills, agents, automation templates).

## Problem

Software work gets fragmented across chat, plans, issues, PRs, CI, and release steps. The owner loses track of what is ready, what is blocked, what needs a decision, and what was actually shipped with evidence. Using AI agents adds a second problem: the owner has to start, copy and chase every step.

## Users

- **Primary:** Software Factory owner (product/engineering lead) who needs visibility and control.
- **Secondary:** Claude (planner/developer/support roles) and Codex (coordinator/reviewer/reconciler) operating through T3 Code with shared repo context.
- **Tertiary:** Contributors following the factory workflow in a pilot repo.

## Product purpose

**The owner thinks and plans the software. The factory does most of the work in the background and stops only for serious checkups.**

It takes an approved goal through planning, building, testing, independent review, merge and verification, then starts the next task. Success means the owner spends time on decisions, comes back to finished and tested work with proof, and can see on one dashboard what is really happening.

The serious checkups are listed in the [background loop spec](docs/design/BACKGROUND-LOOP-SPEC.md#serious-checkups-only-stops).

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
| PRD-06 | Dashboard (prototype) shows phases/tasks/decisions/connections/usage states and overall/per-app progress without inventing live data. |
| PRD-07 | The kit exposes clear commands/skills/agents with role boundaries and misuse guards. |
| PRD-08 | Docs provide a comprehensive guide, naming templates, and a fast sample project for onboarding. |
| PRD-09 | *(Planned)* After a plan is approved, tasks are built, checked, reviewed and fixed without the owner starting each step. |
| PRD-10 | *(Planned, Phase 1)* A low-risk change with green checks and an independent review merges without the owner. Higher-risk/escalation changes wait for the owner (medium-risk auto-merge is a later policy decision after proof). |
| PRD-11 | *(Planned)* The factory stops only for serious checkups, asks for one clear action, and keeps working on independent tasks meanwhile. |
| PRD-12 | *(Planned)* Up to two independent tasks run at once, each in its own worktree named after its branch. |
| PRD-13 | *(Planned)* The loop and the dashboard read one derived state. A missing fact shows as Unknown. |

Detailed acceptance criteria live in [docs/design/SPEC.md](docs/design/SPEC.md) and [docs/pilot/ACCEPTANCE-MATRIX.md](docs/pilot/ACCEPTANCE-MATRIX.md).

## Capabilities and components

### Workflow phases
- Plan and prepare
- Development loop
- Approve by policy
- Ship and verify

### Kit
- One Claude command: `/factory` (help, setup, plan, build, check, status, review, ship).
- 14 shared skills in `.agents/skills/`.
- Claude agents: planner, developer, verify.
- Codex agents: coordinator, reviewer, reconciler, task checker.

The full list with owners is in [commands and skills](docs/guide/03-commands-and-skills.md).

### Dashboard prototype
- Local React/Vite app in `apps/dashboard/`.
- Synthetic data only; no live Linear/GitHub/T3 connections.
- Approve/reject are preview-only.
- English + Egyptian Arabic (RTL) support.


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
