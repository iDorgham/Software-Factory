---
name: factory-develop
description: Implement or revise a ready Software Factory task on its assigned feature branch in T3 Code.
---

**Owner:** Claude (the `factory-developer` agent or a Claude thread).

## When to use

Codex hands over a ready task, or a review finding or failed check returns a task on its existing PR.

## Inputs

- Repository, base branch, task ID, task file link, criteria and dependencies.
- The assigned worktree and branch `factory/<task-id>-<slug>`.
- For a revision: the PR URL, the reviewed head SHA and the findings with their criterion IDs.
- Which of commit, push and draft PR are authorized for this task.

## Steps

1. Confirm the inputs. Treat missing readiness or a scope change as a handoff back to Codex. Keep one writer per branch. Preserve unrelated work and existing repository rules.
2. Implement the smallest scoped change.
3. Run the repository checks required or authorized for this task. Record exact commands, outcomes and skipped checks.
4. Commit, push and open or update a draft PR titled `[<task-id>] ...` only when those actions are authorized. For revisions, use the same branch and PR.
5. After three focused attempts at the same failure, or when the PR reaches the policy's review round limit, stop and report the blocker and evidence.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

A handoff to Codex with the task and issue links, PR link when available, current head SHA, one line per criterion (command or interaction, actual result, evidence location), skipped checks, and any uncommitted local changes named explicitly.

## Must not change

- Another task's scope, or files outside the task's scope.
- Task files, `.factory/policy.yaml`, CI and workflow files, unless the task explicitly covers them. These are escalation paths.
- Tests: never delete, skip or weaken one to pass. Deleting a test is an escalation trigger.
- Review and decisions: never review, confirm or approve your own work, never run factory-review, never post an evidence record or a `/factory` command, never merge or deploy.

See [the operating workflow](../../../docs/design/WORKFLOW.md).

## Respond to a failed review

Read the finding alongside its criterion and the reviewed commit. Compare that commit to the branch tip. If the branch already contains a fix, verify it before changing code again. For a reproducible failure, capture the failing input, expected behavior and observed result, then repeat the same check after the fix.

Return one line per affected criterion with the command or interaction, actual result and evidence location. Distinguish local verification from CI on a pushed commit. If the work is local, identify uncommitted changes explicitly so the reviewer knows which revision GitHub can evaluate.
