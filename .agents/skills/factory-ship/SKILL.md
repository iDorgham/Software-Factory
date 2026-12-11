---
name: factory-ship
description: Track an authorized Software Factory merge and release to verified behavior on its target.
---

**Owner:** Codex `factory_coordinator` only.

## When to use

The decision check shows success, or the owner approved the exact head SHA, and merge or release is authorized for this repository and target. Also when resuming after an interrupted release.

## Inputs

- PR URL and the approved head SHA, with the decision check run or owner command that approved it.
- The repository's branch rules, release pipeline and authorized target.
- The task's criteria and the behavior check to run on the target.
- The recovery owner or procedure.

## Steps

1. Read [the shipping workflow](../../../docs/design/WORKFLOW.md) and the target repository's release rules. Verify that the approval applies to the exact revision, that required checks are current, and that each action is authorized. Record the approved revision and target before acting.
2. Use the current branch rules and existing release pipeline for separately authorized merge and deploy actions. Re-read current state before each mutation, and look for an existing release or recovery run before retrying.
3. After delivery, trace the reviewed PR through its merge or squash commit to the artifact produced by the release run, and to the deployment record for the requested environment. If the mapping is missing, record what is known and leave verification pending.
4. Exercise the changed behavior on that target. Record the environment, deployed revision or artifact ID, release URL, criterion, observation and time.
5. If verification fails, keep the task open, attach the failing observation and route it to the recovery owner. Mark shipped only after the target check succeeds.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

A release record linked from the task: target, deployed revision or artifact, release run, behavior check and result, and recovery reference if any. This is the evidence for [AC-05](../../../docs/pilot/ACCEPTANCE-MATRIX.md#product-acceptance-criteria).

## Must not change

- The approval scope: confirmation never authorizes deployment, and an approval for one SHA never covers another.
- The release pipeline: reuse it. Do not build or run a second deployment path.
- A failed or unverified release: it stays open. Never mark it shipped.
