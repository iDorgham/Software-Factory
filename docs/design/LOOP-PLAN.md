# Plan: automated delivery loop

**Status:** Proposed. Nothing here is built or observed yet, except SF-009.

Implements [LOOP-SPEC.md](LOOP-SPEC.md). One task is one pull request. Updated 10 December 2026, after PR #9 merged.

## Order

| Step | Task | Depends on | Who | What you get |
|---|---|---|---|---|
| **Fix** | | | | |
| 1 | [SF-009](../pilot/tasks/SF-009-repair-main.md) Repair what PR #9 merged | none | Claude | **Done** in [PR #10](https://github.com/iDorgham/Software-Factory/pull/10), merged as `bba2273` |
| 2 | [SF-010](../pilot/tasks/SF-010-ci-and-branch-protection.md) CI and branch protection | SF-009 | Claude, you | Broken code cannot reach `main` |
| **See** | | | | |
| 3 | [SF-018](../pilot/tasks/SF-018-factory-state.md) One reader for factory state | SF-009 | Claude | A one-command status |
| 4 | [SF-019](../pilot/tasks/SF-019-live-dashboard.md) Live dashboard | SF-004, SF-018 | Claude | Real progress on screen |
| **Automate** | | | | |
| 5 | [SF-011](../pilot/tasks/SF-011-identities.md) Separate identities | SF-009 | You | Reviews and approvals that can be told apart |
| 6 | [SF-012](../pilot/tasks/SF-012-green-merge-decision.md) Merge rules and review cases | SF-009 | Claude | Your ticked cases, enforced |
| 7 | [SF-013](../pilot/tasks/SF-013-fix-skill.md) Fix CI and comments | SF-010 | Claude | `/factory fix` |
| 8 | [SF-020](../pilot/tasks/SF-020-notify-owner.md) Notify you | SF-011, SF-012, SF-019 | Claude | Pop-up and mention when you are needed |
| 9 | [SF-014](../pilot/tasks/SF-014-codex-review-handoff.md) Automatic Codex review | SF-011, SF-012 | Claude | No more copying PRs to Codex |
| 10 | [SF-015](../pilot/tasks/SF-015-one-command-surface.md) One command, fewer files | SF-013 | Claude | A kit that fits on one page |
| 11 | [SF-016](../pilot/tasks/SF-016-run-loop.md) The run loop | SF-014, SF-015, SF-020 | Claude | `/factory run` |
| 12 | [SF-017](../pilot/tasks/SF-017-prove-and-enable.md) Prove it, then enable | SF-016 | Claude, you | Hands-off merging |
| **Reduce your part** | | | | |
| 13 | [SF-021](../pilot/tasks/SF-021-browser-tests.md) Browser tests | SF-010, SF-019 | Claude | Fewer changes to test by hand |

SF-011 is the one only you can do, so start it any time after SF-009. SF-021 can come as soon as SF-019 is merged.

## Checkpoints

1. **After SF-010:** `main` is clean and protected.
2. **After SF-019:** you can watch real progress, while the process is still manual.
3. **After SF-020:** the factory tells you when it needs you.
4. **After SF-017:** the whole loop runs unattended.

Stop at any checkpoint and what you have still works.

## Toward 100% automatic

Every case that needs you is a tick in [REVIEW-CASES.md](../automation/REVIEW-CASES.md). After each batch of merged tasks, look at which cases actually caught something. Untick the ones that never did, or build what their last column describes.

## Expect to approve these yourself

Most tasks here edit the factory's own rules, so they match HR-01 to HR-03. Automatic merging pays off on ordinary code changes afterwards.

## Not planned

Approving from inside the dashboard (SF-007), agent usage figures (SF-008), a hosted dashboard, parallel tasks and deployment.
