# Create and use Software Factory

Set up one pilot through the T3 Code MCP connection. Claude plans and develops. Codex coordinates and reviews. Linear holds the plan and backlog. GitHub holds execution issues, pull requests, checks, and release records.

## 1. Set up the workspace

1. Open or add the repository as a T3 Code project. Confirm that the Claude and Codex MCP sessions point to the same project and can use the connected Linear MCP plugin. Connect the authorized GitHub account and Linear team in T3 Code. Check that each role can access the intended repository and team.
2. Record the GitHub repository and base branch, Linear team and project, permitted providers, and allowed release target. Copy the [policy template](../automation/factory.policy.yaml) to `.factory/policy.yaml` in the repository and fill in the task prefix, required check names, eligible changes, escalation triggers, publishing route, and the developer, reviewer and decision publisher identities. The decision publisher is a GitHub App, not the login Claude and Codex use. Record where to find credentials through the platform’s secret settings. The developer, reviewer and decision publisher Apps are created with the one-click setup, which keeps their keys out of git: `/factory setup status`, then `/factory setup apps`. See the [GitHub Apps guide](../guide/09-github-apps.md).
3. Choose how to publish issues and record it as `publishing.route` in the policy file. For this factory, use the Ready-task handoff to preview or publish only tasks Codex has checked. Use native Linear two-way sync only when every new Linear issue in that team should be mirrored to the configured repository. Use one publisher per task.
4. Start in preview mode. If a test target exists, rehearse one small change in that target. Enable approval, merge, and deployment separately after their pilot checks pass.
5. Ask the Codex coordinator to run factory-onboard and complete the [Pilot Ready gate](../pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate). Install the decision check in report-only mode with [the gate guide](../automation/REPORT-ONLY-GATE.md#1-one-time-setup-in-the-target-repository).

## 2A. Start a new project

1. Create the project’s GitHub repository under the intended account or organization. Choose visibility and the default branch. Add the repo to T3 Code.
2. Tell Claude what the first release should let a user do. Ask it to draft the spec, technical decisions when needed, implementation plan, and one task per independently reviewable change.
3. Have Codex check the spec and readiness. Adopt the first ready task and publish the plan summary to the selected Linear project. Use the [handoff recipe](../automation/LINEAR-HANDOFF.md) to preview its GitHub issue and then publish when authorized.
4. Set up the project’s normal PR checks and a preview or other suitable target. Name the required checks in the repo’s branch rules and in the policy file. Keep the first PR focused on a small user outcome with an observable acceptance check.
5. Have Claude open a draft PR. Run the [report-only review and human decision gate](../automation/REPORT-ONLY-GATE.md) before enabling confirmation.

## 2B. Adopt an existing project

1. In T3 Code, open the existing repo and read the applicable instructions, README, current roadmap, specs, and decisions. Check Git status and isolate changes in a worktree. Use the existing base branch, file conventions, tests, and release workflow.
2. Inventory active branch rules, trusted check publishers, code owners, PR author identity, release environments and current CI failures. Preserve the existing rules. If a required check is already failing, record it as a blocker and route it for triage.
3. Link an existing Linear or GitHub issue where possible. Claude writes only the missing plan and acceptance criteria for that change. Codex previews the links before importing or creating anything.
4. Run the factory beside the existing process on one PR. Have Codex report the evidence and decision, then compare it with the team’s normal review. Verify a push during review invalidates the prior evidence.
5. Opt in one repo or team at a time. Keep repository-specific exceptions, including code owner or client rules. For Studio, software PR confirmation and approval of social content are separate decisions.

## 3. Run a task in T3 Code

Use the [factory agent kit](AGENT-KIT.md) for the Claude and Codex roles. Copy the prompt for each stage from [PROMPTS.md](PROMPTS.md), beginning with Claude’s planning prompt. Each step names its recommended model, and [MODELS.md](MODELS.md) explains the picks by role and risk. Pass the same task ID and links between threads.

**First successful run:** one task, one linked issue, one reviewed PR, and one evidence record. If the release target is authorized, include the released version and a check run on that target.

If the T3 Code MCP connection is interrupted during a task, use the [native-client fallback](AGENT-KIT.md#if-t3-code-is-unavailable) and keep the same Git task ID, issue, branch, and PR. Verify the current records in Linear and GitHub before resuming the loop.

References: [T3 Code source control and issue tools](https://github.com/pingdotgg/t3code/blob/main/docs/user/source-control.md), [Linear’s GitHub integration](https://linear.app/docs/github#configure-github-issues-sync).
