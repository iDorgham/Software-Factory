# Software Factory Command Cheat Sheet

A plain-language guide to factory commands and skill entry points. For the full reference, see [docs/guide/03-commands-and-skills.md](../guide/03-commands-and-skills.md).

## Slash commands (present in `.claude/commands`)

| Command | Plain-language purpose | Owner | When to use |
|---|---|---|---|
| `/factory-dev` | Implement a ready task (dev intent) | Claude `factory-developer` | Building a ready task on its branch |
| `/factory-build` | Build/fix/polish/maintain a ready task | Claude `factory-developer` | Same as dev, alternate intent name |
| `/factory-check` | Local self-check (tests/kit/critique/security); not official review | Current thread (self-check) | Before handing off to `factory_reviewer` |
| `/factory-git` | Git actions with safety checks | Claude (commit/push) / Codex (merge/release) | Status/diff/log/commit/push/merge with boundaries |
| `/factory-review` | Route PR revision to Codex reviewer for evidence record | Codex `factory_reviewer` only | Reviewing a PR before owner approval |
| `/factory-ship` | Track authorized merge & release | Codex `factory_coordinator` | After owner authorization |
| `/factory-status` | Report stage/blockers/checks/options | Codex `factory_coordinator` (read-only ok) | Checking where a task/PR stands |
| `/factory-sync` | Report drift between files/records | Current thread / reconciler for repairs | After merges or when records drift |
| `/factory-help` | Explain roles/workflow/permissions from repo docs | Any thread | Learning how the factory works |
| `/factory-setup` | Guided setup: fill TODOs, configure GitHub/Linear/T3/policy/decision, automate safe `gh` steps | Setup facilitator (local prep); Codex owns onboarding/publishing writes | Finishing TODO setup; for repo onboarding handoff use Codex `factory-onboard` |

## Skills / agent intents (use by skill name)

| Skill | Plain-language purpose | Owner | When to use |
|---|---|---|---|
| `factory-meeting` | Brainstorming/discovery; batch questions | Claude `factory-facilitator` | Starting or clarifying an idea |
| `factory-plan` | Create spec/design/plan/tasks | Claude `factory-planner` | Turning an idea into ready tasks |
| `factory-discover` | Inspect existing codebase before planning | Claude `factory-discovery` | Unknown behavior/conventions |
| `factory-docs` | Check/update docs after changes | Claude `factory-docs` | After feature/merge when docs drift |
| `factory-security` | Secrets/permissions/branch protection scan | Claude `factory-security` | Before push/merge/onboarding |
| `factory-coordinate` | Readiness, routing, handoff coordination | Codex `factory_coordinator` | Coordinating work |
| `factory-publish` | Preview/publish ready task to Linear/GitHub | Codex `factory_coordinator` | Publishing authorized handoff |
| `factory-reconcile` | Diagnose record drift/duplicates (read-only) | Codex `factory_reconciler` | Broken handoff state |
| `factory-ship` | Merge/release follow-through (authorized) | Codex `factory_coordinator` | Shipping verified change |

> Note: only commands listed in `.claude/commands/` are slash commands. Other factory actions are skills/agents invoked by name.
