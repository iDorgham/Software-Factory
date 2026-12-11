---
id: SF-017
risk: high
change_type: configuration
depends_on: [SF-016]
release_target: none authorized yet
---
# SF-017 · Prove the loop, then enable auto-merge

**Outcome:** A real task goes from Todo to merged with no owner action.

**Scope:** One small non-gate-file change in this repository, then the policy switch. Covers the review part of SF-003; release verification stays in SF-003.

1. Run the loop with the decision check in `report-only`. Compare its verdict with yours on each PR. Report-only checks cannot block a merge, so this step proves only that the verdicts match.
2. Confirm policy hardening first: `scripts/**`, `docs/automation/action/**`, `AGENTS.md`, and `CLAUDE.md` are escalated in `.factory/policy.yaml` (owner change). Turn `mode: publish` on (low-risk changes only) and require `factory/decision` from the decision App in branch protection.
3. Enable auto-merge on `main` (`allow_auto_merge` and `delete_branch_on_merge` on the repository) only after step 2 passes.
4. With auto-merge enabled and `factory/decision` required, run/confirm the cases that must not merge: failing check, unresolved thread, a medium-risk change, a change under `scripts/**`, and a new push after review. Each must show the expected blocking decision (`fail`/`action_required` as applicable) and must not merge.
5. Run one more low-risk task end to end.

**Criteria:**
- AC-01: Every case in step 4 returns the expected blocking decision and stays unmerged while auto-merge is enabled.
- AC-02: The step 5 low-risk task merges with no owner action, and the next task is picked up (AL-10).

**Verification:** Run record with PR, evidence comment, check run and merge commit links.
