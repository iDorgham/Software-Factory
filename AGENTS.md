# Software Factory project instructions

Read the [project guide](README.md) and the relevant document under [docs](docs/guide/README.md) before changing the factory. Follow the workspace's parent instructions and the specific task from Dorgham.

**Goal:** the owner thinks and plans; the factory does most of the delivery work and stops only for serious checkups. The current direction is the [background loop](docs/design/BACKGROUND-LOOP-SPEC.md), which is planned, not running yet.

Claude prepares development plans and implementation. Codex coordinates, reviews, and follows delivery. Work takes place through the T3 Code MCP connection with the shared Linear MCP plugin available to both roles. The skill and agent files are in [the agent kit](docs/start/AGENT-KIT.md). Codex uses factory-onboard, factory-coordinate, factory-publish and factory-ship through the `factory_coordinator`, and factory-reconcile through the read-only `factory_reconciler`. Only the `factory_reviewer` role runs factory-review. It posts the evidence record as a PR comment and never publishes a check, approves, merges, or posts a `/factory` owner command. Only the repository owner posts `/factory approve` or `/factory reject`.

Keep the shared skills, Claude entry points, diagrams, and linked docs in sync when moving or changing a file. The current project contains documentation, visuals, and agent instructions. Describe a proposed automation as proposed until its integration and permissions have been configured and observed. The decision check in `docs/automation/action/` is unit-tested and installed in this repository in report-only mode; its automatic runs are not working yet. Run `node scripts/check-kit.mjs` after moving or renaming a file. Keep `docs/` root folder-only (no loose files): place new docs in the correct category and follow `docs/guide/08-file-naming-and-folders.md`.

## Worktree and branch names

T3 Code names a worktree folder after the branch it is created with, so name the branch when you create the worktree: `factory/<ID>-<short-slug>` for a task (`factory/SF-013-fix`), `<type>/<short-slug>` otherwise (`docs/setup-guide`). Pass it as `workspaceStrategy.branch` to `t3_thread_launch`, or as `branch` to `t3_worktree_handoff`. A worktree created without a name gets a `t3-<random>` folder that stays even after the branch is renamed. Do not move an existing worktree folder; its thread points at that path.

## Response & Workflow Standards

All agents, subagents, and slash commands in this kit follow these standards:

1. **Agent Attribution**: Start or end every reply with `**Agent:** <agent-name>`. When two or more agents contribute to a single reply, label each agent's section individually.
2. **Command Misuse Guard**: If a user invokes a command with missing context, wrong role, or ambiguous intent, notify them clearly and ask a simple **Yes / No** confirmation question before proceeding.
3. **Closed-Loop Handoffs & Blocker Escape Hatch**: After any merge or review, run or remind `/factory status` so Linear, GitHub, and local task files stay aligned. If an agent hits a blocker twice, route to `factory_reconciler` (state/links) or `factory-planner` with factory-meeting (unclear requirements).

Read and follow [the shared response standard](docs/start/RESPONSE-STANDARD.md) for substantive replies. Write in plain English for people who are not developers. Every reply, short ones included, ends with one [Next step block](docs/start/RESPONSE-STANDARD.md#the-next-step-block): **Next Prompt**, **Next PowerShell code** or **Next terminal code**, naming who acts and the model from [the model guide](docs/start/MODELS.md) (`none` for an owner PR decision, with `/factory status` as the prompt). Claude prompts use `/factory`; Codex prompts name a skill such as `$factory-review`. The one exception is a progress update sent while tool work continues in the same turn. Never show a token or private key; see [secrets and bot sign-in](docs/start/RESPONSE-STANDARD.md#secrets-and-bot-sign-in). Codex has no hook that checks this. A bare `/factory` or `/factory help` is a valid read-only request, not misuse.
