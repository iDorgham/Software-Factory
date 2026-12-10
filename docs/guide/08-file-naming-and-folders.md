# 8. File naming and folder conventions

This page defines where files go and how to name them so docs stay clean, predictable, and easy to find.

## Rule 1: No loose files in `docs/` root

`docs/` contains **only category folders**. Do not create files directly in `docs/`.

Current categories:

```text
docs/
  guide/         # comprehensive guide, how-to, index
  start/         # setup, prompts, agent kit, command cheat sheet
  design/        # specs, workflow, plans, dashboard design/read models
  automation/    # policy, wiring, TODO setup, decision-check docs/templates
  pilot/         # pilot inventory, acceptance matrix, task files
  report/        # historical audits/reviews/reports
  tasks/         # task indexes (dashboard/SDD)
  archive/       # superseded/legacy docs kept for reference
```

## Rule 2: Put every new doc in the right category

| If the doc is... | Put it in | Naming style | Example |
|---|---|---|---|
| Guide/how-to/index | `docs/guide/` | `NN-kebab-case.md` (numbered section) or `UPPER-CASE.md` for special index | `06-sample-project.md`, `INDEX.md` |
| Setup/prompt/agent-kit reference | `docs/start/` | `UPPER-KEBAB.md` | `SETUP.md`, `PROMPTS.md` |
| Product/spec/design/plan | `docs/design/` | `UPPER-KEBAB.md` | `SPEC.md`, `DASHBOARD-SPEC.md` |
| Automation/policy/wiring/TODO/evidence | `docs/automation/` | `UPPER-KEBAB.md` (or existing template name) | `WIRING-GUIDE.md`, `TODO-SETUP-GUIDE.md` |
| Pilot task | `docs/pilot/tasks/` | `SF-NNN-kebab-case.md` | `SF-022-release-notes.md` |
| Pilot record/matrix | `docs/pilot/` | `UPPER-KEBAB.md` | `PILOT-INVENTORY.md` |
| Task index (dashboard/SDD index) | `docs/tasks/` | `UPPER-KEBAB.md` / README | `README.md` (task files stay in `docs/pilot/tasks/`) |
| Historical report/audit/review | `docs/report/` | descriptive kebab-case, include date when useful | `software-factory-audit-2026-12-06.md` |
| Old/superseded doc (kept for history) | `docs/archive/` | keep original name or clear kebab-case | `FACTORY-COMPLETE-GUIDE.md` |

## Rule 3: Use consistent naming

- **Guide sections:** `NN-kebab-case.md` (two digits, one topic per file).
- **Reference docs:** `UPPER-KEBAB.md` (clear noun/topic, no vague names like `notes2.md`).
- **Task files:** `SF-NNN-kebab-case.md` (stable ID, never rename after publishing).
- **Dates:** use `YYYY-MM-DD` when date matters.
- **No spaces** in new filenames; use kebab-case.

## Rule 4: Update indexes when adding docs

When you add/move a doc:
1. Put it in the correct category folder.
2. Add a link in the nearest index (`docs/guide/INDEX.md`, `docs/guide/README.md`, or the folder README).
3. Run `node scripts/check-kit.mjs`.

## Task file template

Path:

```text
docs/pilot/tasks/SF-<NNN>-<short-slug>.md
```

Template:

```md
# SF-NNN - <Title>

## Status
Backlog | Ready | In progress | In review | Waiting for owner | Shipped | Verified

## Outcome
<what user-visible outcome this task delivers>

## Scope
- In scope:
- Out of scope:

## Dependencies
- <task IDs or none>

## Acceptance checks
- [ ] <observable check>
- [ ] <observable check>

## Evidence
- PR:
- Head SHA:
- Checks:
- Review:
- Release/verification:

## Links
- Linear:
- GitHub issue:
- PR:
```

## PR evidence placement

- Use [docs/automation/PR-EVIDENCE-TEMPLATE.md](../automation/PR-EVIDENCE-TEMPLATE.md).
- Evidence must reference the **current head SHA** and policy version.
- Do not create a separate approval record outside the defined GitHub command/check flow.

## Quick decision checklist (before creating a doc)

- Is it a how-to/guide? -> `docs/guide/`
- Is it setup/prompt/agent reference? -> `docs/start/`
- Is it spec/design/plan? -> `docs/design/`
- Is it policy/wiring/automation/TODO? -> `docs/automation/`
- Is it a task index? -> `docs/tasks/` (task files stay in `docs/pilot/tasks/`)
- Is it pilot task/record? -> `docs/pilot/` or `docs/pilot/tasks/`
- Is it historical audit/report? -> `docs/report/`
- Is it obsolete but worth keeping? -> `docs/archive/`

If none fit, add a new category folder (not a root file) and update `docs/guide/INDEX.md`.
