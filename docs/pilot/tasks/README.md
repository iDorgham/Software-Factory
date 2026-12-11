# Implementation tasks

| ID | Task | Depends on |
|---|---|---|
| [SF-001](SF-001-pilot-target.md) | Record the pilot and access mapping | None |
| [SF-002](SF-002-linked-handoff.md) | Preview and run one Linear-to-GitHub handoff | SF-001 |
| [SF-003](SF-003-review-and-ship.md) | Prove the review and shipping loop | SF-002 |
| [SF-004](SF-004-dashboard-decisions.md) | Resolve dashboard product and security design | None |
| [SF-005](SF-005-dashboard-read-model.md) | Define dashboard data and progress read model | SF-004 |
| [SF-006](SF-006-dashboard-overview.md) | Build the plan, task, and progress overview | SF-005 |
| [SF-007](SF-007-dashboard-approval-actions.md) | Add owner approval actions, if approved by design | SF-004, SF-006 |
| [SF-008](SF-008-t3-and-agent-usage.md) | Connect T3 Code MCP and agent usage | SF-004, SF-005, SF-006 |
| [SF-009](SF-009-repair-main.md) | Repair what PR #9 merged | None |
| [SF-010](SF-010-ci-and-branch-protection.md) | Real CI and branch protection | SF-009 |
| [SF-011](SF-011-identities.md) | Separate identities | SF-009 |
| [SF-012](SF-012-green-merge-decision.md) | Merge-when-green rules (deferred) | SF-009 |
| [SF-013](SF-013-fix-skill.md) | Fix CI failures and review comments | SF-010 |
| [SF-014](SF-014-codex-review-handoff.md) | Automatic Codex review | SF-011 |
| [SF-015](SF-015-one-command-surface.md) | One command, fewer files, real templates | SF-013 |
| [SF-016](SF-016-run-loop.md) | The run loop | SF-013, SF-014, SF-018 |
| [SF-017](SF-017-prove-and-enable.md) | Prove the loop, then enable auto-merge | SF-016 |
| [SF-018](SF-018-factory-state.md) | One reader for factory state | SF-009 |
| [SF-019](SF-019-live-dashboard.md) | Live dashboard | SF-004, SF-018 |
| [SF-020](SF-020-notify-owner.md) | Notify the owner | SF-011, SF-012, SF-019 |
| [SF-021](SF-021-browser-tests.md) | Browser tests that replace manual testing | SF-010, SF-019 |

SF-009 to SF-021 implement the [background loop](../../design/BACKGROUND-LOOP-SPEC.md), which builds on the earlier [delivery loop spec](../../design/LOOP-SPEC.md), in the order given by the [background loop plan](../../design/BACKGROUND-LOOP-PLAN.md). Acceptance criteria for SF-009 to SF-021 are in each task file; they are not rows in the [acceptance and evidence matrix](../ACCEPTANCE-MATRIX.md), which covers SF-001 to SF-008.

Each file starts with the front matter from the [task file format](../../../.agents/skills/factory-plan/SKILL.md#task-file-format). Dashboard tasks are proposed planning work; SF-004 must resolve the design decisions before implementation, and SF-007 remains conditional on owner approval of decision submission.
