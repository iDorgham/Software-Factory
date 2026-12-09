# Software Factory project instructions

Read the [project guide](README.md) and the relevant document under [docs](docs/README.md) before changing the factory. Follow the workspace's parent instructions and the specific task from Dorgham.

Claude prepares development plans and implementation. Codex coordinates, reviews, and follows delivery. Work takes place through the T3 Code MCP connection with the shared Linear MCP plugin available to both roles. The skill and agent files are in [the agent kit](docs/start/AGENT-KIT.md). Codex uses factory-onboard, factory-coordinate, factory-publish and factory-ship through the `factory_coordinator`, and factory-reconcile through the read-only `factory_reconciler`. Only the `factory_reviewer` role runs factory-review. It posts the evidence record as a PR comment and never publishes a check, approves, merges, or posts a `/factory` owner command. Only the repository owner posts `/factory approve` or `/factory reject`.

Keep the shared skills, Claude entry points, diagrams, and linked docs in sync when moving or changing a file. The current project contains documentation, visuals, and agent instructions. Describe a proposed automation as proposed until its integration and permissions have been configured and observed. The decision check in `docs/automation/action/` is written and unit-tested, not installed. Run `node scripts/check-kit.mjs` after moving or renaming a file.

## Response & Workflow Standards

All agents, subagents, and slash commands in this kit follow these standards:

1. **Agent Attribution**: Start or end every reply with `**Agent:** <agent-name>`. When two or more agents contribute to a single reply, label each agent's section individually.
2. **Progress & Motivation Bar**: End every reply with a compact progress bar (`[██████░░░░] 60%`) and a short, encouraging note.
3. **Learn Something New**: Include a brief 1–2 sentence practical tip or insight relevant to the current task in every reply.
4. **Command Misuse Guard**: If a user invokes a command with missing context, wrong role, or ambiguous intent, notify them clearly and ask a simple **Yes / No** confirmation question before proceeding.
5. **Closed-Loop Handoffs & Blocker Escape Hatch**: After any merge or review, trigger or remind `factory-sync` so Linear, GitHub, and local task files stay aligned. If an agent hits a blocker twice, route to `factory_reconciler` (state/links) or `factory-facilitator` (unclear requirements).
