---
id: SF-017
risk: high
change_type: configuration
depends_on: [SF-016]
release_target: none authorized yet
---
# SF-017 · Prove the loop, then enable auto-merge

**Outcome:** A real task goes from Todo to merged with no owner action, except a ticked review case, and you can watch it happen on the dashboard.

**Scope:** One small non-gate-file change in this repository, then the policy switch. Covers the review part of SF-003; release verification stays in SF-003.

1. Run the loop with the decision check in `report-only`. Compare its verdict with yours on each PR. Report-only checks cannot block a merge, so this step proves only that the verdicts match.
2. Turn `mode: publish` and `autonomy: green` on, and require `factory/decision` from the decision App in branch protection. Then rerun the cases that must not merge: failing check, unresolved thread, a ticked review case, and a new push after review. Each must stay unmerged.
3. Enable auto-merge on `main` (`allow_auto_merge` and `delete_branch_on_merge` on the repository). Do this only after step 2 passes, because auto-merge with no review gate would merge a PR on CI alone.
4. Run one more task end to end.

**Criteria:**
- AC-01: Every case in step 2 stays unmerged under publish mode.
- AC-02: The step 3 task merges with no owner action other than a ticked review case, and the next task is picked up (AL-10).

**Verification:** Run record with PR, evidence comment, check run and merge commit links.
