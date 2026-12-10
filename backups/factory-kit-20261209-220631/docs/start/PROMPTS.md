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

## Plain-language intents

Seven words you can use in a normal request, such as "status: blockers". They are not installed commands and nothing parses them, so paste the recipe when a thread needs its limits. If a request could mean two intents, the thread should ask which one before any write. `/factory approve` and `/factory reject` are the owner's PR comments: no recipe posts, imitates or replaces them.

### factory: help

> Factory help: [overview, roles, workflow, skills or permissions]. Repository: [URL]. **Owner:** this thread, Claude or Codex. Answer from the repository's instructions, agent kit and skill files, and cite the files. Separate what is written from what has been observed to work. **Writes:** nothing. **Hand off:** name the role and skill that own any follow-up action.

### status: where things stand

> Status: [summary, blockers, checks, explain or options] for [task ID or project] in [repository]. Linear project: [link]. **Owner:** the Codex `factory_coordinator` with factory-coordinate; any other thread may answer read-only from the linked records. **Writes:** nothing. Link each source and name the revision. Say what is done, what is blocked and what you could not read or verify, with no percentages. **Hand off:** one next action and its owner.

### plan: define the work

> Plan: [new, refine, split or check]. Repository: [URL]. Outcome: [what someone should be able to do]. Authorized: [which planning files you may write, or none]. **Owner:** Claude with factory-plan, which asks only about material gaps. **Writes:** the authorized spec, plan, design and task files; "check" writes nothing. Do not change application code, existing task IDs, the policy file, Linear status, GitHub issues or PRs, or a merged task's risk or change type outside a planning PR the owner merges. **Hand off:** the Codex coordinator, with file links, the first ready task and open decisions.

### build: implement a ready task

> Build: [task, fix, polish or maintain]. Task: [ID and link]. Repository: [URL]. Branch: [assigned branch]. Authorized: [local edits, commit, push, draft PR]. **Owner:** Claude with factory-develop. **Writes:** that task's branch and scope, and only the authorized actions. If there is no ready task, hand the request back to Codex before any edit. The one exception is a specific local edit I authorize directly here within that task's scope, which covers that edit only, with no commit, push or PR. Never review or approve your own work. **Hand off:** Codex, with the results per criterion, head commit, PR link if one exists and any uncommitted changes.

### check: local self-check

> Check: [tests, kit, critique or security] on [branch, diff or files] in [repository]. **Owner:** this thread. A thread checking its own work is doing a self-check. **Writes:** nothing; edit no files and install nothing. Run only the repository's existing checks ("kit" means `node scripts/check-kit.mjs`) and report exact commands, results and what you skipped. This is not official review: post no evidence record, PR comment or `/factory` command. **Hand off:** fixes to build or plan; official review to the Codex `factory_reviewer` with factory-review.

### git: repository actions

> Git: [status, diff, log, branch, commit, push, merge or release] in [repository], target [branch or PR]. Authorized: [exact actions]. **Owner:** any thread for status, diff and log; Claude with factory-develop for branch, commit and push; the Codex `factory_coordinator` with factory-ship for merge and release. **Writes:** only the authorized action, and only from its owning role. Never force-push, reset or rewrite history unless Authorized names it. Preserve work you did not make, and do not use stash, which every worktree of a repository shares. **Hand off:** if this thread does not own the action, name the owner and give the branch and head commit instead of running it.

### sync: find drift

> Sync: [records or docs] for [task ID or area] in [repository]. Linear project: [link]. **Owner:** this thread reports drift between files; missing, duplicated or conflicting Linear and GitHub records go to the Codex `factory_reconciler` with factory-reconcile. **Writes:** nothing. Say what disagrees, link both sides and mark anything you could not read. **Hand off:** record repairs to the coordinator to preview; a needed doc fix to planning as a task.
