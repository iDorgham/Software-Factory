# Dashboard task list

The dashboard code belongs in the Software Factory repository. **Studio is the first project being tracked by the dashboard**, so its project plan, task files, Linear records, GitHub issues/PRs, checks, and release evidence come from Studio and its connected systems.

The canonical task files stay in [pilot/tasks](../pilot/tasks/README.md). This index avoids duplicating task IDs or creating a second task source of truth.

| ID | Task | Depends on | State |
|---|---|---|---|
| [SF-004](../pilot/tasks/SF-004-dashboard-decisions.md) | Resolve dashboard product and security design | None | Owner choices recorded; security design review remains |
| [SF-005](../pilot/tasks/SF-005-dashboard-read-model.md) | Define dashboard data and progress read model | SF-004 | Reviewed; source boundary corrected |
| [SF-006](../pilot/tasks/SF-006-dashboard-overview.md) | Build the plan, task, and progress overview | SF-005 | In progress: local prototype with synthetic data |
| [SF-007](../pilot/tasks/SF-007-dashboard-approval-actions.md) | Add owner approval actions | SF-004, SF-006 | Blocked pending security review and test-repository validation |
| [SF-008](../pilot/tasks/SF-008-t3-and-agent-usage.md) | Connect T3 Code MCP and agent usage | SF-004, SF-005, SF-006 | Planned; requires source and usage metric decisions |

SF-006 does not connect to Linear or GitHub. It builds the UI from clearly labeled fixture data. Live provider reads and approval writes require their separate security and access checks.
