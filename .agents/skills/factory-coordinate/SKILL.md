---
name: factory-coordinate
description: Coordinate Software Factory stages and Claude handoffs in T3 Code, including plan readiness, blockers, and PR follow-through.
---

**Owner:** Codex `factory_coordinator` only.

## When to use

At every stage boundary: a plan arrives from Claude, a task needs routing, a PR needs review, a decision is pending, or a task was interrupted.

## Inputs

- Project, repository, base branch, Linear team and project, task ID, `.factory/policy.yaml`, and what the caller authorized.
- Linked records: task file, Linear item, GitHub issue, PR, latest evidence comment and `factory/decision` check.

## Steps

1. Read the inputs and [the workflow](../../../docs/design/WORKFLOW.md). Determine the current stage, the next owner, and what evidence or dependency is missing.
2. For a plan: review it against the request. Check that each task has an ID, risk, change type and verification. Return concrete gaps, prioritize one ready task, and record the handoff to its Claude thread or worktree. A new worktree gets its branch name at creation ([worktree and branch names](../../../AGENTS.md#worktree-and-branch-names)). Before a task goes to build, have `factory_task_checker` check it when starting an agent is authorized; send on only a `ready` task.
3. Read Linear through the MCP plugin before routing. Treat Linear as the status source. Preview every Linear write, confirm the canonical task ID and target repository, and use factory-publish for authorized publishing. Do not create a second item because a search result is incomplete.
4. Route publishing to factory-publish, review to the `factory_reviewer` running factory-review, interrupted handoffs to `factory_reconciler`, and release to factory-ship. Use T3 Code linked work when exposed; otherwise give an exact handoff in the current thread.
5. When the decision check shows human review, give the owner the PR, the check link, the rule or trigger and the exact decision needed, as in [the gate guide](../../../docs/automation/REPORT-ONLY-GATE.md#4-the-human-decision-gate). When it shows "Owner decision overdue", remind the owner in Linear. When the owner rejects, turn the reason into a finding for Claude on the same PR.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

The current stage, evidence links, next owner and exact next action, using the [compact handoff block](../../../docs/design/WORKFLOW.md#compact-handoff-block) at stage boundaries. When answering status questions, follow [status without invented progress](../../../docs/design/WORKFLOW.md#status-without-invented-progress) (no percentages; mark unverified or unreadable items explicitly). If blocked, the retained task and the missing input or decision.

## Must not change

- PR review, evidence records, `/factory` owner commands and decision checks: the coordinator does none of them.
- Product code and planning files: Claude owns them.
- Anything outside the caller's authorization. Starting another agent, PR watcher or background job requires authorization.
- More than one active coordinator per repository during the pilot. See [concurrency and retries](../../../docs/automation/LINEAR-HANDOFF.md#concurrency-and-retries).

## Resume an interrupted task

Look up the Git task ID in the plan, Linear and GitHub. Read the current PR head, check results and any existing review record before assigning work. If records disagree, use Git for scope, Linear for task status and GitHub for the actual PR state.

A ready task with no issue goes to publishing. An issue with no implementation goes to Claude. A new PR revision goes to the reviewer once its evidence is available. A reproducible failure goes to the existing developer worktree. If an earlier run already deployed the revision, resume at target verification. Include the link that justifies the selected stage.
