---
id: SF-009
risk: medium
change_type: bugfix
depends_on: []
release_target: none authorized yet
---
# SF-009 · Repair what PR #9 merged

**Status:** Done. Merged in [PR #10](https://github.com/iDorgham/Software-Factory/pull/10) as `bba2273`.

**Outcome:** `main` has no failing workflow, no weaker gate, no dead commands and no duplicate copy of the kit.

**Scope:** One new branch and PR. No new features.

1. Reduce the `factory-decision` workflow to manual dispatch until SF-011 provides its credentials.
2. Make `.github/factory/decision-core.mjs` identical to `docs/automation/action/decision-core.mjs`, and make `check-kit.mjs` fail when the copies differ.
3. Delete `backups/`.
4. Delete the commands that share a name with a skill: plan, docs, meeting, security, premerge.
5. Remove the progress-bar, tip and motivation requirements.
6. Delete the pre-merge gate skill, agent and screenshot-commit rule; the decision check replaces it.
7. Pin `actions/setup-node` to a commit SHA.

**Criteria:**
- AC-01: `node scripts/check-kit.mjs` and `node --test docs/automation/action/decision-core.test.mjs` pass.
- AC-02: Changing one copy of the decision script alone makes the kit check fail.
- AC-03: No name exists in both `.claude/commands/` and `.claude/skills/`.
- AC-04: Merging the PR produces no failed workflow run on `main`.

**Verification:** Run the two commands; edit one script copy and rerun; list both folders; `gh run list --branch main` after merge.
