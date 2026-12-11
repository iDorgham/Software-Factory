---
id: SF-012
risk: high
change_type: integration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-012 · Merge-when-green rules

**Deferred (11 December 2026):** the owner chose automatic merging for low-risk changes only ([background loop](../../design/BACKGROUND-LOOP-SPEC.md)). Do not start this without a new owner decision. If resumed, this task must be rewritten to match that decision before implementation (do not assume high-risk auto-merge).

**Outcome (deferred; requires new decision):** If re-approved, define how green-mode confirmation applies by risk level. Current approved direction is low-risk auto-merge only.

**Scope:** `decision-core.mjs` (both copies), its tests, the review-case reader, the policy file and template, the task file format, and the policy docs.

1. Add `autonomy: green | eligible-only` to the policy. `eligible-only` is today's behavior and stays the template default.
2. Under `green`, these rules still apply in full: required checks, E7 (not a draft, same repository, author is the developer identity), E8 (round limit), E9 (reviewer evidence). Under `green`, E1, E2, E4 and E5 are reported but do not block.
3. Under `green`, a path or test rule blocks only when its review case is ticked. Map each case to its trigger:
   - HR-01 blocks when any file under `.github/**` changed.
   - HR-02 blocks when `.factory/**`, `docs/automation/**` or `scripts/check-kit.mjs` changed.
   - HR-03 blocks when `.agents/**`, `.claude/**`, `.codex/**`, `AGENTS.md` or `CLAUDE.md` changed.
   - HR-04 blocks when a test file was deleted, when a test is skipped (`.skip`, `xit`, `pytest.mark.skip` and the like, found in the diff), or when the reviewer's `triggers_fired` lists tests removed or coverage lowered.
   - HR-05 blocks when `docs/pilot/tasks/**` changed.
   - HR-06 blocks when the task file has a non-empty `manual_test`.
   - HR-07 blocks when a criterion has `judgment: true`.
   - HR-08 blocks when a PR comment comes from an account outside the trusted list: `cubic-dev-ai[bot]`, the reviewer identity and the owner.
   - HR-09 blocks when `triggers_fired` lists client-or-production-data.
   The policy file gains `trusted_commenters` holding the logins above.
4. Read the ticked cases from the base branch. A PR matching a ticked case is `human-review` and names the case ID. A missing or unreadable file makes every PR `human-review`.
5. Make `/factory approve` unable to pass a draft or a failing or pending required check.

**Criteria:**
- AC-01: (Deferred/rewrite needed) Under any future green mode, the allowed risk levels must match the then-current owner decision and policy (current approved: low-risk only).
- AC-02: With HR-01 and HR-04 ticked, a PR editing `.github/**` or deleting a test is `human-review`, and the result names `HR-01` or `HR-04` (AL-04).
- AC-03: Owner approval with a failing check is not a success (AL-04).
- AC-04: All existing tests pass under `eligible-only`.
- AC-05: Unticking HR-01 changes the result for a matching PR. A missing review-case file, or one that cannot be read, makes every PR `human-review` (AL-11).
- AC-06: Under `/factory approve`, a draft PR and a pending required check each stay non-success.

**Verification:** `node --test docs/automation/action/decision-core.test.mjs`, with one test per criterion. Each test uses a fixture PR and asserts the state and, where it applies, the case ID.
