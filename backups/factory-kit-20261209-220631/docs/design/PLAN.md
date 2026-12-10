# Implementation plan

## 1. Establish the pilot

Select a repository and a small task. Run factory-onboard and complete the [Pilot Ready gate](../pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate). Inspect its current instructions, branch rules, CI, and release target. Map the Linear team/project and GitHub repository explicitly. Commit the repository's [policy file](../automation/POLICY.md) in report-only mode. Get the initial state in T3 Code and record it in the pilot inventory.

## 2. Prove plan-to-issue in preview mode

Have Claude prepare a real plan and one ready task with synthetic or public-safe content. Have Codex preview the Linear plan update and GitHub issue body. Include an unready task in the preview to show why it produces no issue.

## 3. Prove one linked handoff

Use the approved publishing method to save the plan and create one GitHub issue. Run it again and confirm the same issue is reused, found by its Git task ID. Walk through the recovery case where issue creation succeeded but the Linear link was interrupted. Start with a Codex-run handoff from T3 Code. Add an event trigger only if the repeatable handoff saves a useful amount of time.

## 4. Prove the PR loop and approval decision

Claude implements the task in T3 Code. Codex reviews the current commit. Install the [decision check](../automation/action/README.md) in report-only mode, follow the [report-only review and human decision gate](../automation/REPORT-ONLY-GATE.md), run [the automation pilot checks](../automation/AUTOMATION.md#pilot-checks-before-enabling-live-confirmation) and post a [PR evidence record](../automation/PR-EVIDENCE-TEMPLATE.md). Record each result in the [acceptance and evidence matrix](../pilot/ACCEPTANCE-MATRIX.md). Verify that a new push makes the previous decision stale and that repeat events do not publish duplicate confirmations. Enable publish mode only after the developer, reviewer and owner have separate identities and the Action has proven that it satisfies the repository’s branch rules with the App identity, and that a PR touching an escalation path is routed to human review.

## 5. Verify delivery

Use the authorized release target and record the exact version and behavior check. Compare elapsed time, manual interventions, review rounds and recovery effort. Expand to additional projects after the first pilot proves the links, approval decisions and verification.

## Existing options

Use T3 Code’s source-control workflow, Linear project documents and GitHub’s existing release pipeline. Linear’s native two-way issues sync is suitable when every newly created issue in a selected Linear team should be mirrored to its paired repository. A controlled Ready-task publisher fits the selected workflow when backlog items must stay in Linear. Avoid running both publishing paths for the same task.

Sources: [T3 Code source control](https://github.com/pingdotgg/t3code/blob/main/docs/user/source-control.md), [Linear GitHub sync](https://linear.app/docs/github#configure-github-issues-sync), [Linear API and webhooks](https://linear.app/docs/api-and-webhooks), [GitHub status checks](https://docs.github.com/en/pull-requests/reference/status-checks), [GitHub Actions repository permissions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository).

## Web dashboard (proposed)

Develop the dashboard using SDD from [DASHBOARD-SPEC.md](DASHBOARD-SPEC.md). Sequence work as follows:

1. Complete the two owner choices in [DASHBOARD-DECISIONS.md](DASHBOARD-DECISIONS.md), then review the proposed defaults for the local prototype, owner-only access, provider reads, and manual refresh.
2. Validate the proposed [read-only data model](DASHBOARD-READ-MODEL.md) against one selected project using existing Linear and GitHub records; do not introduce a competing task-status store.
3. Build the plan, task, progress, and approval-needed views against the agreed design and acceptance criteria.
4. If approved actions are in scope, implement and verify the narrowly authorized approval path separately from merge and deployment, with audit evidence and stale-revision protection.
5. Pilot with the selected repository only after access and recovery behavior are verified.

This is a planning sequence, not authorization to configure provider access, choose a hosting service, or enable approval writes. Those choices require an explicit reviewed design.
