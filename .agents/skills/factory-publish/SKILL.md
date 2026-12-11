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
2. Before the preview, run the required dedup preflight for each task ID: search the selected Linear project for the `[<task-id>]` title prefix across all item states, including completed, canceled, and archived, and search the target repository's open **and closed** issues for `<!-- factory-task: <task-id> -->`. Verify each match against the task and destination; stop for reconciliation if the Linear search cannot confirm coverage of those states, another search is incomplete, or multiple plausible matches are returned.
3. Default to a preview of the exact destination and safe content. For both the Linear issue and GitHub execution issue, state explicitly whether the action is **create** or **reuse**, and show the matching record's title and URL when reusing.
4. In an authorized write, repeat the dedup preflight immediately before any create. Upsert the existing Linear plan and create only records confirmed missing by that check.
5. Link the two records. Do not mark the handoff complete until both links are recorded. After an ambiguous write or a failed link-back, look up the existing record before retrying, within the [retry budget](../../../docs/automation/LINEAR-HANDOFF.md#concurrency-and-retries).

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

Each destination with its URL and whether the record was created, reused or still awaits linking, plus any pending step.

## Must not change

- The deduplication key: the Git task ID only. Never key on a Linear issue ID.
- The route: only the one the policy names. Never run native sync and this route for the same team and repository.
- Private context: it stays in its authorized system, never in a public issue body.
- Records of an unready task: it gets no GitHub issue.

## Recover a partial handoff

If Linear contains the task and GitHub creation times out, search GitHub again by the task marker, including closed issues. With one matching issue, verify its repository and purpose, then repair the missing link within the authorized write. With multiple matches, return their URLs to the coordinator for reconciliation with factory-reconcile.

Under native sync, inspect the integration mapping and wait for the mirrored issue. Under controlled publishing, create the missing record only after checking the destination.
