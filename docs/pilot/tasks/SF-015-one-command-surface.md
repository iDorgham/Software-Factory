---
id: SF-015
risk: medium
change_type: refactor-no-behavior-change
depends_on: [SF-013]
release_target: none authorized yet
---
# SF-015 · One command, fewer files, real templates

**Outcome:** One `/factory <subcommand>` entry point, and a kit whose parts are checked to fit together.

**Scope:** Kit files and their docs, following [the kit table](../../design/LOOP-SPEC.md#kit-after-the-change).

1. Add the `factory` router skill with the subcommands that exist; SF-016 adds `run`, `next` and `stop`. Remove the old commands.
2. Remove the extra agents, the merged docs, meeting, premerge and security skills, and the retired-skills folder.
3. Add `docs/templates/TASK-TEMPLATE.md` and `.github/pull_request_template.md` (task link, criteria with evidence, checks run).
4. Extend `check-kit.mjs`: every subcommand maps to an existing skill, every agent's skills exist, no duplicate names.
5. Update `AGENTS.md`, `CLAUDE.md`, `AGENT-KIT.md`, `PROMPTS.md` and `WORKFLOW.md` to match.
6. Merge `FACTORY-COMPLETE-GUIDE.md`, `NEW-PROJECT-GUIDE.md`, `TODO-SETUP-GUIDE.md`, `WIRING-GUIDE.md` and `COMMANDS.md` into `docs/start/SETUP.md` and `AGENT-KIT.md`. Update the export script to match.

**Criteria:**
- AC-01: A subcommand pointing at a missing skill fails the kit check (AL-08).
- AC-02: No document mentions a removed command or agent, except historical reports.

**Verification:** `node scripts/check-kit.mjs`; search for each removed name.
