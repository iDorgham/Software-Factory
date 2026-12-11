# Software Factory product spec

> The current goal and direction are in the [background loop](BACKGROUND-LOOP-SPEC.md): you plan, the factory does most of the work and stops only for serious checkups.

> PRD summary: [PRODUCT.md](../../PRODUCT.md). This document is the detailed product spec and acceptance criteria.

## Goal

The repository owner can start with a change in T3 Code and see what is ready to build, what needs attention, and what actually shipped. A routine change should progress through approval without manual intervention when the repository allows it. The owner decides complicated, risky, or inconclusive cases.

## Roles and records

| Role or system | Responsibility |
|---|---|
| Claude | Writes the software spec, design when needed, plan and tasks. Implements and revises changes in an isolated worktree. |
| Codex | Reviews plan readiness, coordinates tasks, publishes the handoff, reviews the latest PR commit and tracks the release. |
| Repository owner | Resolves significant product choices and exceptions. Sets repository and release permissions. |
| T3 Code | Workspace used by the owner, Claude and Codex. Links work to the relevant threads and issues. |
| Git | Versions the development documents and implementation. |
| Linear | Holds the project plan summary, task backlog, status and links to GitHub. |
| GitHub and CI | Hold execution issues, branches, draft PRs, checks and release evidence. Repository rules govern merges. |

## Pilot scope

One project, one GitHub repository, one Linear team and project, one eligible task and one authorized verification target. Use existing GitHub checks and the project’s existing release pipeline where available. Use a sandbox or preview for the first deployment rehearsal if production readiness is unconfirmed.

Keep software release approval separate from approvals inside the product. For example, Studio’s human approval for social content continues to apply regardless of how a software PR is approved.

## Acceptance criteria

| ID | Observable outcome |
|---|---|
| AC-01 | A versioned plan and task file identify the user outcome, scope, dependencies, acceptance criteria and checks. Codex can say why a task is ready. |
| AC-02 | Publishing the same ready task twice produces one GitHub issue in the intended repository and bidirectional links, keyed by the Git task ID. A task still in the backlog produces no issue. |
| AC-03 | Claude implements on one branch. A failed check or Codex review finding returns to Claude on the same PR. New commits require fresh evidence. |
| AC-04 | A change that is eligible under the repository's [policy file](../automation/POLICY.md) gets confirmation only when every criterion has linked evidence, required checks are current, Codex clears the reviewed revision, and the owner-controlled decision check validates the record. The confirming identity is not the PR author. A new push or policy change supersedes the decision. Ineligible, risky or ambiguous cases go to the repository owner. |
| AC-05 | A release record identifies the target and shipped revision, includes a successful behavior check, and links back to the task. A failed check keeps the release open for recovery. |

## Decisions still open

Select the pilot repository and target, Linear team/project, and which merge and deploy actions are allowed. Fill in the repository's policy file: eligible change types and paths, size limits, escalation triggers, publishing route, review round limit, and the developer, reviewer and decision publisher identities. See the [pilot inventory](../pilot/PILOT-INVENTORY.md).

Use the [setup guide](../start/SETUP.md) to onboard a repository and the [automation contract](../automation/AUTOMATION.md) to configure how confirmation is published. Each criterion's reproducible test is in the [acceptance and evidence matrix](../pilot/ACCEPTANCE-MATRIX.md), which also lists the outcomes this spec does not yet define, such as pilot metrics and expansion thresholds.

## Development method

Software Factory uses spec-driven development (SDD): capture the user outcome and acceptance criteria, resolve material product and technical decisions, create a sequenced plan and reviewable task files, check readiness, then implement and verify against those criteria. Do not start implementation while a blocking product or security decision remains unresolved.

## Proposed web dashboard

The initial feature requirements are documented in [DASHBOARD-SPEC.md](DASHBOARD-SPEC.md), with working defaults and the two pending owner choices in [DASHBOARD-DECISIONS.md](DASHBOARD-DECISIONS.md). The dashboard is an additional view and interaction surface; Linear, GitHub, and the release system remain the sources of truth. No approval action or hosted deployment should be implemented until the related identity, permission, and hosting design is reviewed.
