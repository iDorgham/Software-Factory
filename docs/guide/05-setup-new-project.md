# 5. Set up a new project

This guide gets a new project ready to use the Software Factory kit.

## Choose your mode

| Mode | Use when | Default |
|---|---|---|
| **Solo / one account** | You are learning or doing everything yourself | `report-only`, manual merge/approval |
| **Separated identities** | Claude/Codex/owner are different actors and you want real automation boundaries | `report-only` first, then publish after a clean proof |

## 0) Preferred: run `/factory setup`

This step has two handoffs. **Onboarding runs in Codex:** ask it to run the `factory-onboard` skill and tell it whether this is a new or existing repo. It reads the repository's instructions, branch rules and required checks, and drafts `.factory/policy.yaml` as an owner PR. It does not scan TODOs or set up workflows. **GitHub Apps run in Claude Code:** check them with `/factory setup status` and create them with `/factory setup apps`, which asks before each write. The decision workflow is copied by the owner from the [action guide](../automation/action/README.md). Use the manual steps below as fallback.

## 1) Create the project folder/repo

Create a normal repo (example):

```text
D:\projects\my-new-app
```

Use one repo per project and keep a clear base branch (usually `main`).

## 2) Copy the factory kit

From this Software Factory repo:

```powershell
node scripts/export-factory-kit.mjs "D:\projects\my-new-app" --dry-run
node scripts/export-factory-kit.mjs "D:\projects\my-new-app" --apply
```

The kit should include at least:

```text
AGENTS.md
CLAUDE.md
.factory/policy.yaml
.agents/skills/
.claude/agents/
.claude/commands/
.claude/skills/
.codex/agents/
.github/factory/
.github/workflows/
docs/
scripts/check-kit.mjs
```

## 3) Fill `.factory/policy.yaml`

Update the real values for the new project:

- `repository.name` / `base_branch` / `task_prefix` / `tasks_path`
- `publishing.linear_team` / `publishing.linear_project`
- `owner` (top-level) / `identities.developer` / `identities.reviewer` / `identities.decision_publisher`
- `required_checks[0].name` and `app`

Keep for the first run:

```yaml
mode: report-only
publishing:
  route: ready-task
```

## 4) Connect T3 Code / GitHub / Linear

- Open the same project folder in T3 Code.
- Make sure Claude and Codex use the same repo and base branch.
- Connect GitHub.
- Connect Linear MCP to the correct team/project (if using publishing).

## 5) Plan the first small task

Use Claude:

```text
Use factory-plan to prepare this change for <project>. Goal: <goal>. Keep the first release small and split into ready tasks with IDs, risk, change_type, and acceptance checks.
```

Or use the facilitation flow first (`factory-meeting`) if the idea is still fuzzy.

## 6) Run one task end to end (safe first milestone)

1. **Plan** — create spec/plan/task files.
2. **Preview publish** (Codex coordinator) — no writes.
3. **Publish** (only with authorization) — create/reuse Linear + GitHub links.
4. **Develop** (Claude) — one ready task on one branch.
5. **Check** — run local checks (`node scripts/check-kit.mjs` and project checks).
6. **Review** — Codex `factory_reviewer` posts evidence for current head SHA.
7. **Ship** — owner-authorized merge/release flow.
8. **Sync** — update/confirm records match reality.

## 7) Validate the kit

```bash
node scripts/check-kit.mjs
node --test docs/automation/action/decision-core.test.mjs
```

## Common mistakes

- Wrong root folder (kit files not at repo root).
- Claude and Codex on different branches/repos.
- Placeholders left in `.factory/policy.yaml`.
- Calling automation "on" before a real evidence-backed run.
- Using two publish routes for the same team+repo.
