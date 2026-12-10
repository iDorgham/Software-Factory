---
id: SF-015
risk: medium
change_type: integration
depends_on: [SF-013]
release_target: none authorized yet
---
# SF-015 · One command, fewer files, real templates

**Outcome:** One `/factory <subcommand>` entry point, and a kit whose parts are checked to fit together.

**Scope:** Kit files and their docs, following [the kit table](../../design/LOOP-SPEC.md#kit-after-the-change). This changes the public command surface, so it is an integration, not a refactor.

1. Add the `factory` router skill. It routes only the subcommands whose skill exists after this task: `plan`, `build`, `fix`, `review` and `ship`. SF-016 adds `run`, `next` and `stop`, and SF-018 adds `status`, which calls its state reader. Remove the old commands.
2. Remove by name: the extra agents `factory-facilitator`, `factory-triage`, `factory-verify`, `factory-docs` and `factory-security`; the `factory-coordinate`, `factory-publish`, `factory-reconcile`, `factory-onboard` and `factory-prompt-engineering` entries only if the kit table no longer needs them; the `.claude/retired-skills/` folder. Keep the shared skills `factory-docs`, `factory-meeting` and `factory-security`, which the kit table still lists.
3. Add `docs/templates/TASK-TEMPLATE.md` and `.github/pull_request_template.md` (task link, criteria with evidence, checks run).
4. Extend `check-kit.mjs`: every subcommand maps to an existing skill, every agent's skills exist, and no name is used by both a command and a skill.
5. Update `AGENTS.md`, `CLAUDE.md`, `AGENT-KIT.md`, `PROMPTS.md` and `WORKFLOW.md` to match.
6. Merge `FACTORY-COMPLETE-GUIDE.md`, `NEW-PROJECT-GUIDE.md`, `TODO-SETUP-GUIDE.md`, `WIRING-GUIDE.md` and `COMMANDS.md` into `docs/start/SETUP.md` and `AGENT-KIT.md`. Update the export script to match.

**Criteria:**
- AC-01: A subcommand pointing at a missing skill fails the kit check. So does an agent naming a missing skill, and a command and skill with the same name (AL-08).
- AC-02: No document mentions a removed command or agent, except historical reports.
- AC-03: The template files exist and contain the three sections named in step 3. The kit check fails if either is missing.
- AC-04: `scripts/export-factory-kit.mjs` produces a copy whose docs match the merged guides, checked by a dry run.

**Verification:** `node scripts/check-kit.mjs` with a seeded bad subcommand, a seeded bad agent skill and a seeded duplicate name; search for each removed name; `node scripts/export-factory-kit.mjs <tmp> --dry-run`.
