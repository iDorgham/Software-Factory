# Copyable prompts for T3 Code

Use these in the project's T3 Code MCP threads. Fill in the repository, outcome, and links before running a prompt. Both Claude and Codex should point to the same T3 Code project and Linear MCP workspace. Claude can read planning context. Codex performs publishing and reconciliation writes. The [setup guide](SETUP.md) explains the first run.

## Claude — plan a change

> Use the factory-plan skill. Project and repository: [name and URL]. User outcome: [what someone should be able to do]. Read this repository's instructions, specs, and decisions. Prepare or update the spec, technical design if needed, implementation plan, and ready task files using the repository's conventions. Give each task a canonical ID (`<PREFIX>-<NNN>`), acceptance criteria, dependencies, a risk level, a change type, and a way to verify it. Report any decision I need to make. Give Codex links to the plan and the first candidate task.

## Codex — review and publish the plan

> Use factory-coordinate and factory-publish. Review Claude's plan against the original outcome. For the first ready task, show a preview of the Linear plan update and the GitHub issue. Linear project: [link]. GitHub repository: [URL]. Use the publishing route in the repository's policy file. Check for an existing issue with the same task ID before creating one. After the authorized handoff, return the task ID, both links, next owner, and any blocker.

## Claude — develop the task

> Use factory-develop. Take ready task [ID and link] in repository [URL]. Work in the assigned T3 Code worktree and feature branch. Implement only that task, run the existing checks that apply, and report the exact commands and results. Commit, push, and open or update its draft PR when those actions are authorized for this task. Return the PR URL and head commit to Codex.

## Codex — review the PR

> As factory_reviewer, use factory-review in report-only mode. PR: [URL]. Compare the latest revision against every acceptance criterion and judge eligibility rules E1 to E9 against the base-branch policy and task file. Post one evidence comment with the `factory-evidence:v1` JSON block: evidence links, required CI results, unresolved findings, the head commit, the policy version, and a decision of waiting, changes requested, human review, or confirmed. Re-read the head SHA before posting. If Claude pushes another commit, reassess that revision in a new comment. Do not publish a check, approve, or post a `/factory` command.

## Codex — follow shipping

> Use factory-ship for PR [URL]. Confirm the approved revision and repository rules. When merge and release are authorized for this repository and target, follow the release pipeline. Record the deployed version and target, run the changed user flow there, and report the actual result. Mark the task shipped after verification or keep it open with the recovery evidence.

## Codex — onboard a repository

> Use factory-onboard for [repository URL] with Linear project [link]. Read its branch rules, required checks, code owners and release workflows. Run a read-only connectivity check from this thread and ask the Claude thread to do the same. Draft `.factory/policy.yaml` in report-only mode as a PR for my review, list the decision App setup I must do, and fill the Pilot Ready gate in docs/pilot/ACCEPTANCE-MATRIX.md. Change no settings.

## Owner — decide a PR in human review

Post on the PR, with the full current head SHA from the `factory/decision` check:

```text
/factory approve <head SHA> <reason>
/factory reject <head SHA> <reason>
```

## Inspect an existing project with Claude

> Use factory-discover for [requested change] in [repository]. Trace the current user action, cite its source and identify the closest existing check. Give the planner the verification gaps.

## Recover a handoff with Codex

> Use factory-reconcile for [Git task ID] in [repository and Linear project]. Find matching records, verify both links and give the coordinator the smallest repair to preview. Use read-only access.

For a pilot, start with [the plan prompt](#claude--plan-a-change). Use the [agent kit](AGENT-KIT.md) to confirm the MCP project and role boundaries. If a skill is not exposed by the T3 Code session, ask the thread to read the matching skill file from this project.
