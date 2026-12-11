---
id: SF-015
risk: medium
change_type: integration
depends_on: [SF-013]
release_target: none authorized yet
---
# SF-015 · One command, fewer files, real templates

**Outcome:** One `/factory <action>` entry point, and a kit whose parts are checked to fit together.

**Already done (11 December 2026 cleanup, before this task started):** [one command file](../../../.claude/commands/factory.md) replaced the thirteen old commands; the agents `factory-facilitator`, `factory-discovery`, `factory-triage`, `factory-docs` and `factory-security`, the retired skill folder and the duplicate guides were removed. `factory-verify` stays because the loop calls it.

**Scope:** What is left. This changes the public command surface, so it is an integration, not a refactor.

1. Add the `fix` action to the command, using SF-013's skill. Wire `status` to use `scripts/factory-state.mjs` when present (fallback to manual status). SF-016 adds `run` and `stop`.
2. Add `docs/templates/TASK-TEMPLATE.md` and `.github/pull_request_template.md` (task link, criteria with evidence, checks run).
3. Extend `check-kit.mjs`: every skill the command links to exists, every agent's skills exist, and no name is used by both a command and a skill.
4. Merge `docs/automation/WIRING-GUIDE.md` into `docs/start/SETUP.md`. Update the export script to match.

**Criteria:**
- AC-01: An action pointing at a missing skill fails the kit check. So does an agent naming a missing skill, and a command and skill with the same name (AL-08).
- AC-02: No active document (outside `docs/report/**` and this task's "Already done" note) mentions a removed command file or removed agent entry point. References to retained skills with the same name are allowed.
- AC-03: The template files exist and contain the three sections named in step 2. The kit check fails if either is missing.
- AC-04: `scripts/export-factory-kit.mjs` produces a copy whose docs match the merged guides, checked by a dry run and an apply-to-temp comparison.

**Verification:** `node scripts/check-kit.mjs` with a seeded bad action, a seeded bad agent skill and a seeded duplicate name; confirm `check-kit` fails when either template is missing or lacks a required section; search for each removed command/agent entry point in active docs (excluding `docs/report/**` and this task file's "Already done" note); run `node scripts/export-factory-kit.mjs <tmp> --dry-run`, then `--apply` to `<tmp>`, compare the copied docs with the merged guides, and remove `<tmp>`.
