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

Each file starts with the front matter from the [task file format](../../../.agents/skills/factory-plan/SKILL.md#task-file-format). Acceptance tests and evidence for every task are in the [acceptance and evidence matrix](../ACCEPTANCE-MATRIX.md). Dashboard tasks are proposed planning work; SF-004 must resolve the design decisions before implementation, and SF-007 remains conditional on owner approval of decision submission.
