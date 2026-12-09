---
name: factory-publish
description: Preview or publish a ready Software Factory plan to Linear and create or reuse its linked GitHub execution issue.
---

**Owner:** Codex `factory_coordinator` only.

## When to use

A task is ready and the coordinator needs a preview of, or an authorized write for, the Linear plan update and its GitHub execution issue.

## Inputs

- Linear team and project, target GitHub repository, allowed issue visibility.
- `publishing.route` from the repository's `.factory/policy.yaml`.
- The plan and the ready task's file, ID and source revision.
- Whether this run is preview or an authorized write.

## Steps

1. Follow [the Linear handoff recipe](../../../docs/automation/LINEAR-HANDOFF.md). Confirm every input before preparing a payload. Publish a plan summary tied to the source revision. Create issue proposals only for ready tasks.
2. Default to a preview of the exact destination and safe content.
3. In an authorized write: upsert the existing Linear plan. Search the target repository's open and closed issues for `<!-- factory-task: <task-id> -->`, and the Linear project for the `[<task-id>]` title prefix, before creating anything. Create only what is missing.
4. Link the two records. Do not mark the handoff complete until both links are recorded. After an ambiguous write or a failed link-back, look up the existing record before retrying, within the [retry budget](../../../docs/automation/LINEAR-HANDOFF.md#concurrency-and-retries).

## Outputs

Each destination with its URL and whether the record was created, reused or still awaits linking, plus any pending step.

## Must not change

- The deduplication key: the Git task ID only. Never key on a Linear issue ID.
- The route: only the one the policy names. Never run native sync and this route for the same team and repository.
- Private context: it stays in its authorized system, never in a public issue body.
- Records of an unready task: it gets no GitHub issue.

## Recover a partial handoff

If Linear contains the task and GitHub creation times out, search GitHub again by the task marker, including closed issues. With one matching issue, verify its repository and purpose, then repair the missing link within the authorized write. With multiple matches, return their URLs to the coordinator for reconciliation with factory-reconcile.

Under native sync, inspect the integration mapping and wait for the mirrored issue. Under controlled publishing, create the missing record only after checking the destination.
