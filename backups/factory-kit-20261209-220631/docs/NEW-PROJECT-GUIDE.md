# New Project Guide (using Software Factory)

This guide is for the moment you want to start a **new project** and use Software Factory as the working system (planning, AI support, review, shipping, evidence).

It answers:
- Where to create the project folder
- How to put Software Factory inside that folder
- Which AI files must be there (skills, agents, subagents, commands, subcommands, templates, scripts)
- How to start planning
- How to run with **one account** or **many accounts**

## Quick answer (short)

1. Create a normal project folder/repo (example: `D:\projects\my-new-app`).
2. Copy the Software Factory kit into that folder.
3. Fill `.factory/policy.yaml` for that project.
4. Open the same folder in T3 Code (Claude + Codex).
5. Start with planning (`factory-plan` / `/factory-plan`), then run one small task end-to-end.

---

## 1) Where to create the project folder

Use a normal location for your projects, for example:

- `D:\projects\my-new-app` (recommended on Windows)
- Or your usual workspace folder

Then create a GitHub repo for it (or create local first, then push). The project folder should be the **repo root**.

Recommended:
- one repo = one project
- keep the base branch as `main` (or be consistent and update policy/workflows)

## 2) How to get Software Factory inside the new project

You have 2 good options.

### Option A (recommended): copy the kit into the new project repo
This makes the project self-contained. The AI files travel with the repo.

From this Software Factory repo, run (one line):

```powershell
node scripts/export-factory-kit.mjs "D:\projects\my-new-app" --apply
```

Optional:

```powershell
# Preview only (safe dry-run)
node scripts/export-factory-kit.mjs "D:\projects\my-new-app" --dry-run

# Overwrite existing files intentionally
node scripts/export-factory-kit.mjs "D:\projects\my-new-app" --apply --force
```

### Option B: copy from the backup folder
Use the backup snapshot:

- `backups/factory-kit-20261209-220631/`

Copy the same kit folders/files into your new project repo root.

## 3) What must be inside the new project folder (AI + factory support)

Minimum required (the kit):

```text
my-new-app/
  AGENTS.md
  CLAUDE.md
  .factory/
    policy.yaml
  .agents/
    skills/                 # shared skill source of truth
  .claude/
    agents/                 # Claude subagents
    commands/               # Claude commands (subcommands/intents)
    skills/                 # Claude skill entry points
    retired-skills/         # retired Claude entry points (notices)
  .codex/
    agents/                 # Codex coordinator/reconciler/reviewer
  .github/
    factory/                # decision scripts (if using decision workflow)
    workflows/              # factory-decision.yml / kit-check.yml
  docs/
    start/                  # setup/prompts/agent-kit
    automation/             # policy/action/evidence templates
    pilot/tasks/            # task files (or your chosen tasks_path)
  scripts/
    check-kit.mjs
```

### What each part does
- **Skills** (`.agents/skills/*`): the real workflow instructions (plan/develop/review/ship/etc.).
- **Claude skill entry points** (`.claude/skills/*`): expose the Claude-owned skills.
- **Agents / subagents** (`.claude/agents/*`): specialized Claude roles (planner, developer, discovery, security, docs, triage, verify, facilitator).
- **Commands / subcommands** (`.claude/commands/*`): quick intent commands (`/factory-plan`, `/factory-dev`, `/factory-status`, etc.).
- **Codex agents** (`.codex/agents/*`): coordinator, reconciler, reviewer (review is reviewer-only).
- **Templates** (`docs/automation/*`, `.factory/policy.yaml`): policy, evidence, handoff, decision templates.
- **Scripts** (`scripts/*.mjs`): kit validation and kit export.

## 4) First setup inside the new project (before coding)

### Step A — Fill the policy (required)
Edit `.factory/policy.yaml` for the new project:

- `repository.name` = `OWNER/REPO`
- `repository.base_branch` = `main` (or your base branch)
- `repository.task_prefix` = short prefix (example: `APP`)
- `repository.tasks_path` = where task files live (example: `docs/pilot/tasks/` or `tasks/`)
- `publishing.linear_team` / `publishing.linear_project`
- `identities.owner` (human), `developer`, `reviewer`, `decision_publisher`
- `required_checks` (exact PR check name + app)

Keep for first run:
- `mode: report-only`
- `publishing.route: ready-task`

### Step B — Set up T3 Code (same project for Claude + Codex)
- Open the new project folder as a T3 Code project.
- Connect GitHub for that repo.
- Connect Linear MCP for the same team/project.
- Make sure Claude and Codex sessions use the **same repo + same base branch**.

### Step C — GitHub automation (only if you want decision workflow now)
- Add `.github` workflow + factory scripts (export already copies them).
- Create GitHub decision App + set Actions variable/secret (see `docs/WIRING-GUIDE.md`).
- Replace `TODO_REQUIRED_CI_WORKFLOW_NAME` in `.github/workflows/factory-decision.yml`.
- Keep report-only first.

## 5) How to start planning (the right way)

### Solo / simple (one account)
1. Open Claude in the project.
2. Start planning:
   - Command: `/factory-plan ...`
   - Or prompt: "Use factory-plan to prepare this change."
3. Claude creates/updates spec + plan + task files (with IDs, risk, change_type, acceptance criteria).
4. Pick **one small ready task** (first task only).
5. Implement with `/factory-dev` or `factory-develop`.
6. Run local checks (`/factory-check` / `node scripts/check-kit.mjs` / project tests).`n7. Run pre-merge gate (`/factory-premerge`) to see if it needs your checkup. If UI changed, attach fresh screenshots (auto-capture when available; timestamp/SHA manifest required).
8. Open PR, review manually (or use Codex reviewer when wired), then merge manually.

### Team/automation flow (many accounts / separated identities)
1. Claude plans (`factory-plan`).
2. Codex coordinator checks readiness (`factory-coordinate`) and previews publish (`factory-publish`).
3. After authorization, coordinator publishes Linear/GitHub links.
4. Claude develops one ready task (`factory-develop`).
5. Codex reviewer posts evidence (`factory-review`).
6. Codex coordinator tracks ship (`factory-ship`) and sync (`factory-sync` / reconcile if needed).

## 6) One account vs many accounts (clear rule)

### One account (you do everything)
Use this if you are solo.
- Works: **yes**
- Setup: easiest
- Mode: `report-only`
- Approval/merge: manual by you
- No need for multiple human accounts
- Decision workflow may stay neutral/fail-closed; that is safe

### Many accounts / separated identities
Use this for real automation boundaries.
- Works: **yes** (recommended for automation)
- `developer`, `reviewer`, `owner` must be separate
- `decision_publisher` = GitHub App slug
- Report-only first, then publish mode after observed clean run

## 7) "Automatic Linear" (what it really means)

It is only automatic when the system actually does it and you can prove it:
- preview happened
- authorized publish happened
- Linear item + GitHub issue created/reused and cross-linked
- rerun produced no duplicate
- status synced from real records

If no evidence links/IDs/SHAs, do not call it automatic.

Use the checklist in:
- [FACTORY-COMPLETE-GUIDE.md](FACTORY-COMPLETE-GUIDE.md)
- [WIRING-GUIDE.md](WIRING-GUIDE.md)

## 8) Copy/paste prompts (good starting point)

### Planning prompt (Claude)
`Use factory-plan to prepare this change for <project>. I want: <goal>. Keep it to one small first release and split into ready tasks with IDs, risk, change_type, and acceptance checks.`

### Coordinator preview (Codex)
`Use factory-coordinate to review this plan and PREVIEW publishing one ready task (<TASK-ID>) to Linear/GitHub. No writes.`

### Build prompt (Claude)
`Use factory-develop for <TASK-ID> on branch <branch>. Only this task scope. Return evidence (commands/results) and PR/head SHA.`

## 9) Common mistakes to avoid

- Starting in the wrong folder (kit not in project root)
- Claude and Codex using different T3 projects/repos/branches
- Filling policy with placeholder values and expecting automation
- Using two publish routes at once (native Linear sync + ready-task route)
- Calling it "automatic" before a real observed run

## 10) Recommended first milestone (safe)

Do one small task only:
1. plan
2. publish preview
3. (optional authorized publish)
4. implement
5. review
6. merge manually
7. capture evidence

That proves the factory works for your project before scaling up.

