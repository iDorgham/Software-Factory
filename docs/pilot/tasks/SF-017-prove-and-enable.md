---
id: SF-017
risk: high
change_type: configuration
depends_on: [SF-016]
release_target: none authorized yet
---
# SF-017 · Prove the loop, then enable auto-merge

**Outcome:** A real task goes from Todo to merged with no owner action, and you can watch it happen on the dashboard.

**Scope:** One small non-gate-file change in this repository, then the policy switch. Covers the review part of SF-003; release verification stays in SF-003.

1. Run the loop with the decision check in `report-only`; you merge by hand and compare its verdict with yours.
2. Run the cases that must not merge: failing check, unresolved thread, gate-file edit, new push after review.
3. Set `mode: publish` and `autonomy: green`, and require `factory/decision` from the decision App in branch protection.
4. Run one more task end to end.

**Criteria:**
- AC-01: Every case in step 2 stays unmerged.
- AC-02: The step 4 task merges with no owner action and the next task is picked up (AL-10).

**Verification:** Run record with PR, evidence comment, check run and merge commit links.
