---
id: SF-012
risk: high
change_type: integration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-012 · Merge-when-green rules

**Outcome:** The decision check passes any green, reviewed PR unless a case ticked in [REVIEW-CASES.md](../../automation/REVIEW-CASES.md) applies.

**Scope:** `decision-core.mjs` (both copies), its tests, the review-case reader, the policy file and template, the task file format, and the policy docs.

1. Add `autonomy: green | eligible-only` to the policy. `eligible-only` is today's behavior and stays the template default.
2. Under `green`: required checks, a confirmed review for the head commit from the reviewer identity, a same-repository non-draft PR and the round limit still apply. Risk, change type, size, dependency changes and named triggers are reported but do not block.
3. Read the ticked cases from the base branch. A PR matching one is `human-review` and names the case ID. A missing or unreadable file means every PR is `human-review`.
4. Add an optional `manual_test` field to task files, holding the steps the owner should try (case HR-06).
5. Make `/factory approve` unable to pass a draft or a failing or pending required check.

**Criteria:**
- AC-01: A high-risk PR with green checks and confirmed review is `confirmed` under `green` (AL-03).
- AC-02: A PR editing `.github/**` or deleting a test is `human-review` under `green` (AL-04).
- AC-03: Owner approval with a failing check is not a success (AL-04).
- AC-04: All existing tests pass under `eligible-only`.
- AC-05: Unticking a case changes the result for a matching PR; removing the file makes every PR wait (AL-11).

**Verification:** `node --test docs/automation/action/decision-core.test.mjs`, one new test per criterion.
