# 2. Roles and workflow

## Roles

| Role / system | Responsibility |
|---|---|
| **Repository owner (human)** | Resolves significant product/risk decisions, controls permissions, authorizes merge/deploy, and posts `/factory approve|reject`. |
| **Claude** | Discovery, spec/plan/task writing, implementation on a feature branch, revision after findings, docs/security/prompt support (per skills). |
| **Codex coordinator** | Readiness check, handoff coordination, publish/ship/sync follow-through. |
| **Codex reviewer** | Read-only review of the current PR revision; posts the evidence record comment. Does not approve, merge, deploy, or publish the decision check. |
| **Codex reconciler** | Read-only diagnosis of missing/duplicate/drifting Linear/GitHub/task records. |
| **T3 Code** | Shared workspace where owner/Claude/Codex work on the same repo/branch context. |
| **Linear** | Planning and task status (when connected). |
| **GitHub + CI** | Issues, branches, PRs, checks, review comments, merge/release evidence. |

## The four phases

| Phase | What happens | Main output |
|---|---|---|
| **1. Plan and prepare** | Define outcome, scope, acceptance criteria, risks, and a small task split. | Versioned spec/plan/task files with IDs |
| **2. Development loop** | Implement one ready task, run checks, open/update PR, fix findings on the same PR. | PR + check results + revisions |
| **3. Approve by policy** | Review current revision against policy and evidence; owner decides exceptions. | Evidence record / owner decision |
| **4. Ship and verify** | Merge/release through authorized path and verify behavior on target. | Release record + verification evidence |

## Development loop (same PR rule)

When a check fails or review finds a blocker, Claude updates the **same branch and same pull request**. A new commit means fresh evidence is required.

```text
ready task -> branch/PR -> checks -> review evidence
                 ^                    |
                 |---- fix on same PR-|
```

## Planning to shipping record chain

```text
Plan -> Task ID -> Linear item -> GitHub issue -> branch -> PR
      -> commit/checks -> evidence -> release -> verification
```

The task ID (for example `SF-001`) is the stable key that connects task files and records.

## Decision outcomes

| Result | Meaning | Next action |
|---|---|---|
| **Waiting** | Evidence missing, pending, or stale | Run/fix checks or refresh evidence |
| **Changes requested** | A check/criterion failed | Revise the same PR |
| **Human review** | Risky/ambiguous/policy exception | Owner decides |
| **Confirmed** | Policy and evidence pass | Authorized confirmation path (only when configured) |

## Handoffs and sync

- After a task is planned: coordinator previews publish, then publishes only with authorization.
- After implementation: reviewer posts evidence for the current head SHA.
- After merge/review: run `/factory status` to confirm records match. If they drift, route authorized updates to the Codex coordinator and diagnosis to the reconciler.
- If a blocker happens twice, route to `factory-reconciler` (state/links) or `factory-planner` (unclear requirements).

## The background loop (planned)

The four phases stay the same. What changes is who moves the work between them: a scheduled lead session in T3 Code instead of you.

| Today | With the loop |
|---|---|
| You start each step | It wakes every 30 minutes and when checks finish |
| You send the PR to the reviewer | Codex is asked automatically |
| You ask for fixes | Failures go back to Claude, up to three tries |
| You merge | Low-risk changes merge themselves; the rest wait for you |
| One task | Up to two independent tasks at once |

Details: [background loop](../design/BACKGROUND-LOOP-SPEC.md).

## One account vs. separated identities

| Mode | Works for | Rule |
|---|---|---|
| **One account (solo)** | Learning/pilot/manual control | Use `report-only`; you can do manual review/merge; do not expect safe automatic confirmation. |
| **Separated identities** | Real automation boundaries | `owner`, `developer`, and `reviewer` must be distinct as policy requires; keep report-only first. |
