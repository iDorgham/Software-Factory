---
description: "Software Factory: one command for help, setup, plan, build, check, status, fix, review and ship."
argument-hint: "[help|setup [status|apps|login|decision|verify]|plan|build|check|status|fix|review|ship] [details]"
---

# /factory

Request: $ARGUMENTS

The first word picks the action. No words means `help`. Plain language works too: pick the action it asks for. If it could mean two actions that write different things, ask which one first.

| Action | What it does | Who does it | May write |
|---|---|---|---|
| `help` | Menu, walkthrough or an answer | this thread | nothing |
| `setup` | Connect GitHub, Linear, T3 Code and the policy | this thread; publishing goes to Codex | setup values the owner confirmed |
| `plan` | Turn an idea into a spec, plan and ready tasks | Claude `factory-planner` | planning files |
| `build` | Build one ready task | Claude `factory-developer` | that task's branch and scope |
| `check` | Run your own tests, security and docs checks | this thread | nothing |
| `status` | What is done, blocked and next | this thread or Codex `factory_coordinator` | nothing |
| `fix` | Fix failing checks or trusted review comments on a PR | Claude `factory-developer` | that PR's existing branch only |
| `review` | Official review of a pull request | Codex `factory_reviewer` | the evidence comment |
| `ship` | Merge and release | Codex `factory_coordinator` | the authorized merge or release |

## Rules for every action

- Before any write, if the target, the task or the authorization is unclear, ask a **Yes / No** question.
- Do only what was authorized. Commit, push, draft PR, merge and deploy are separate permissions.
- Never force-push, reset or rewrite history unless the user names it. Keep work you did not make. Do not use stash, which every worktree of a repository shares.
- `/factory approve` and `/factory reject` are the owner's comments on a GitHub pull request, not actions of this command. Never post them.
- Follow [the response standard](../../docs/start/RESPONSE-STANDARD.md).

## help

Read [the command reference](../../docs/guide/03-commands-and-skills.md). With no topic, show the actions in plain words and recommend one next step; if the goal is unknown, offer setup, an existing task, or learning the workflow. With a topic, answer from current repository files and link the source. For "what remains", read the current task files, not old conversations. End with one prompt the user can copy.

## setup

Run it through the `factory-setup` agent ([agent](../agents/factory-setup.md), [skill](../../.agents/skills/factory-setup/SKILL.md)). The second word picks a subcommand; none means `status`. Bare `/factory setup` is read-only. Drafting the policy from the repository's TODOs and confirmed values is onboarding (the `factory-onboard` skill), which opens the policy as an owner PR:

| Subcommand | Does | Needs the owner's yes |
|---|---|---|
| `status` | Read-only status table with the next link per open row | no |
| `apps` | Creates the missing Apps one at a time (one click each), with the key-location question | yes |
| `login` | Scaffolds a reviewer or developer login script; runs a login only if asked in this turn | yes |
| `decision` | Stores the decision client ID and key in `factory-decision` (`-WhatIf` first) | yes |
| `verify` | Offline tests, check-kit, decision-core test, final status | no |

Get the owner's yes before editing policy or workflow files, setting GitHub Actions variables, changing branch rules or creating repositories. Policy and workflow changes go through an owner PR, never `main`. Secret values, the GitHub App key and Linear sign-in are the owner's own steps: never ask for a secret in chat or write one to a file. GitHub MCP cannot create an App, so the one-click helper is the path. Report-only is the default.

After setup, `/factory review` needs the reviewer identity to be ready. Run `setup status` first and check the reviewer rows.

## plan

Follow [factory-plan](../../.agents/skills/factory-plan/SKILL.md). For a rough idea, start with [factory-meeting](../../.agents/skills/factory-meeting/SKILL.md). For existing code, start with [factory-discover](../../.agents/skills/factory-discover/SKILL.md).

## build

Follow [factory-develop](../../.agents/skills/factory-develop/SKILL.md). Needs a ready task and its assigned branch. Use `factory-verify` to test each acceptance criterion. Hand Codex the results, head commit, PR link and any uncommitted changes. Never review or approve your own work.

## check

Run only the checks the repository already has (here: `node scripts/check-kit.mjs` plus the project's tests and build). For secrets use [factory-security](../../.agents/skills/factory-security/SKILL.md) and never print a value. For outdated docs use [factory-docs](../../.agents/skills/factory-docs/SKILL.md). Report each command, its result and what you skipped. This is a self-check: no evidence record and no PR comment.

## status

Say what is done, what is blocked, what you could not read and the one next action with its owner. Link each source and name the revision; no percentages. This covers `git status`, `log` and `diff`, and drift between files, Linear and GitHub. Missing, duplicate or conflicting records go to the Codex `factory_reconciler` with [factory-reconcile](../../.agents/skills/factory-reconcile/SKILL.md).

## fix

Follow `factory-fix` (SF-013, when that skill exists) for the fix flow. Needs the PR URL/number and its current head SHA. Fix only failing checks and trusted review comments on that PR's existing branch; never widen scope, never delete/skip tests to go green, never force-push, and never merge/approve. If the fix skill is not installed yet, report that SF-013 is still pending and hand the owner the next action.

## review

Claude never runs [factory-review](../../.agents/skills/factory-review/SKILL.md) or approves a pull request. In a Claude thread, run `setup status` (or the status JSON), so the Codex reviewer knows whether its identity is ready, then end with the [reviewer bot steps](../../docs/start/RESPONSE-STANDARD.md#example-the-reviewer-bot-reviews-a-pr): sign in, start Codex in the same window, and paste a `$factory-review` prompt with the PR URL, the head SHA and that status. The reviewer posts with its own App token, set up by [factory-bot-auth](../../.agents/skills/factory-bot-auth/SKILL.md).

## ship

Only the Codex `factory_coordinator` merges or releases, with [factory-ship](../../.agents/skills/factory-ship/SKILL.md). It needs the owner's authorization, the PR URL, the exact approved head SHA and the release target; if any is missing, stop and ask. In a Claude thread, hand over a prompt instead. After a merge, run a security check when in scope, then name the next ready task and remind the user to run `/factory status`.
