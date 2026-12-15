# Software Factory agent kit

Use the kit from the T3 Code project where the task runs. The T3 Code MCP connection and shared Linear MCP plugin are available to both Claude and Codex. Claude plans and develops. Codex coordinates, reviews, and follows the release. The skills describe the workflow. The optional agent definitions establish roles for sessions that support custom agents.

## Skills

| Skill | Role | When to use it |
|---|---|---|
| [factory-onboard](../../.agents/skills/factory-onboard/SKILL.md) | Codex coordinator | Prepare a repository and complete the Pilot Ready gate |
| [factory-discover](../../.agents/skills/factory-discover/SKILL.md) | Claude discovery | Trace existing behavior and verification before planning |
| [factory-reconcile](../../.agents/skills/factory-reconcile/SKILL.md) | Codex reconciler | Diagnose an interrupted handoff and propose a repair |
| [factory-plan](../../.agents/skills/factory-plan/SKILL.md) | Claude | Prepare or revise the spec, design, plan and task files |
| [factory-develop](../../.agents/skills/factory-develop/SKILL.md) | Claude | Build or revise a ready task in its assigned worktree |
| [factory-coordinate](../../.agents/skills/factory-coordinate/SKILL.md) | Codex coordinator | Identify the current stage, ready task, blocker or next handoff |
| [factory-publish](../../.agents/skills/factory-publish/SKILL.md) | Codex coordinator | Preview or publish the Linear plan and linked GitHub issue |
| [factory-review](../../.agents/skills/factory-review/SKILL.md) | Codex reviewer only | Review the exact PR revision and post its evidence record as a PR comment |
| [factory-ship](../../.agents/skills/factory-ship/SKILL.md) | Codex coordinator | Track approved merge and release actions through target verification |
| [factory-prompt-engineering](../../.agents/skills/factory-prompt-engineering/SKILL.md) | Claude | Write, revise, shorten, or evaluate prompts in the kit |
| [factory-meeting](../../.agents/skills/factory-meeting/SKILL.md) | Claude facilitator | Run plain-language brainstorming meetings with local question batching |
| [factory-security](../../.agents/skills/factory-security/SKILL.md) | Read-only auditor | Audit secrets/API keys, branch protection, and Actions permissions |
| [factory-bot-auth](../../.agents/skills/factory-bot-auth/SKILL.md) | Claude (setup and login only) | Authenticate a GitHub App bot with a key kept out of git; never posts reviews |
| [factory-docs](../../.agents/skills/factory-docs/SKILL.md) | Claude docs | Check and draft README/docs updates after features or merges |
| [factory-setup](../../.agents/skills/factory-setup/SKILL.md) | Claude or Codex | Guided setup |

The shared skill bodies live under `.agents/skills/`. Claude gets entry points under `.claude/skills/`; the Codex-only skills have none. In Claude, the one [`/factory` command](../../.claude/commands/factory.md) routes to them.

Every shared skill has the same sections: owner, when to use, inputs, steps, outputs, and must not change. Each agent definition points to its skill and repeats only its boundary.

Review has one owner: the factory-review skill, run only by the `factory_reviewer` agent. The coordinator routes PRs to it and does not review. The decision is published by the [owner-controlled decision check](../automation/AUTOMATION.md#trust-boundary-and-identities). Keep both folders and their supporting docs together when adapting the kit to another repository. The [setup guide](SETUP.md) explains how to onboard a new or existing project.

## Optional agents

| Runtime | Agent | Responsibility |
|---|---|---|
| Claude Code | [factory-planner](../../.claude/agents/factory-planner.md) | Meeting, discovery, issue triage, plan and task files |
| Claude Code | [factory-developer](../../.claude/agents/factory-developer.md) | Implement a ready task and return verification evidence |
| Claude Code | [factory-verify](../../.claude/agents/factory-verify.md) | Run tests and check each acceptance criterion |
| Claude Code | [factory-setup](../../.claude/agents/factory-setup.md) | Set up the GitHub Apps, keys and decision secrets (one click per App), then hand the gate to onboarding |
| Codex | [factory_coordinator](../../.codex/agents/factory-coordinator.toml) | Manage readiness, publishing, handoffs, and release follow-through |
| Codex | [factory_reviewer](../../.codex/agents/factory-reviewer.toml) | The only role that reviews a PR revision and writes its evidence record |
| Codex | [factory_reconciler](../../.codex/agents/factory-reconciler.toml) | Return verified links and the missing operation to the coordinator |
| Codex | [factory_task_checker](../../.codex/agents/factory-task-checker.toml) | Say whether a task is clear enough to build unattended |

## Codex slash commands

Claude has one command, `/factory`. Codex commands are files in `.codex/prompts/`. Copy them once per machine, from the kit's root folder:

```powershell
New-Item -ItemType Directory -Force "$HOME\.codex\prompts" | Out-Null
Copy-Item ".codex\prompts\factory-*.md" "$HOME\.codex\prompts\"
```

Then restart Codex or start a new chat so it picks up the copied prompts.

| Command | Codex role |
|---|---|
| `/prompts:factory-onboard` | factory_coordinator |
| `/prompts:factory-coordinate` | factory_coordinator |
| `/prompts:factory-publish` | factory_coordinator |
| `/prompts:factory-review` | factory_reviewer only |
| `/prompts:factory-ship` | factory_coordinator |
| `/prompts:factory-reconcile` | factory_reconciler |

OpenAI now prefers skills to custom prompts, and prompts can disappear after a Codex update. If `/prompts:factory-*` is missing, invoke the skill by name (for example `$factory-ship`).

## First run in T3 Code

1. Open the T3 Code MCP project at the folder that contains the kit. For another project, add the kit to that project's checkout while preserving its existing instructions. Confirm both the Claude and Codex threads use the same project, repository, Linear MCP workspace/team and base branch.
2. Start a Claude thread and run `/factory plan` to prepare this change.
3. In a Codex thread, run `/prompts:factory-coordinate` with the task ID, repository, Linear project link and plan link, and ask for a publishing preview of that ready task. The T3 Code MCP thread should load the shared skill and use its connected GitHub and Linear MCP tools. Claude may read the Linear project and attach planning context. Codex owns readiness, publishing and reconciliation writes. If a skill or custom agent is not listed in T3 Code, ask the thread to read its file by path. Use the same project links in both threads.
4. After you authorize the handoff, run `/prompts:factory-publish <task ID> I authorize this publish.` to connect the Linear item and GitHub issue. Give Claude the task and branch with `/factory build`.
5. Run `/prompts:factory-review <PR-URL> at head <SHA>` in the Codex `factory_reviewer` thread, which applies factory-review in report-only mode. The report should identify the current commit, criteria evidence, check runs, verdict and next action. See [the automation guide](../automation/AUTOMATION.md) for enabling an eligible check or approval and [the evidence template](../automation/PR-EVIDENCE-TEMPLATE.md) for its record.

These files do not grant credentials, configure MCP tools, or schedule any work. The reviewer's read-only role is an instruction until the runtime enforces it. Give the reviewer a read-only sandbox and a credential that can comment on issues and PRs but cannot push, publish checks, approve, or merge. With a fine-grained token that is Issues read and write, and Contents, Pull requests, Checks and Metadata read only; Pull requests write is excluded because it allows approvals. Automatic confirmation, merge and deployment remain repository settings and separate decisions.

## If T3 Code is unavailable

Use the same checkout and task records in native Claude Code and Codex sessions. Run `/factory plan` and `/factory build` from Claude Code. Run `factory-coordinate`, `factory-publish`, and `factory-ship` from the Codex coordinator; run `factory-review` only from the separate Codex reviewer with read-only credentials. Open the skill file by path when a client does not discover it. Pass the Git task ID, Linear and GitHub links, branch, PR URL, and head commit between sessions explicitly. Check GitHub and Linear directly for current state before each handoff; a chat transcript is not the system of record. Resume in T3 Code with those same links when available.

## Planning aids

factory-plan asks only about [material gaps](../../.agents/skills/factory-plan/SKILL.md#gate-0-material-gaps) and has a [spec template](../../.agents/skills/factory-plan/SPEC-TEMPLATE.md). Handoffs use the [compact handoff block](../design/WORKFLOW.md#compact-handoff-block) and report [status without invented progress](../design/WORKFLOW.md#status-without-invented-progress). Claude completed a read-only trial of these in [the 8 December trial report](../report/WORKSPACE-KIT-TRIAL-2026-12-08.md); write runs and Codex runtime scenarios remain unverified.

References: [Codex skill discovery](https://developers.openai.com/codex/skills), [Codex custom agents](https://developers.openai.com/codex/subagents), [Claude Code skills](https://code.claude.com/docs/en/skills), [Claude Code custom agents](https://code.claude.com/docs/en/sub-agents).
