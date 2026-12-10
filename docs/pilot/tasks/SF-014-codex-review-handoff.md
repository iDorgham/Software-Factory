---
id: SF-014
risk: high
change_type: integration
depends_on: [SF-011, SF-012]
release_target: none authorized yet
---
# SF-014 · Automatic Codex review

**Outcome:** The Claude thread requests a Codex review and the evidence appears on the PR without the owner moving anything.

**Scope:** `factory-review`, the reviewer agent, and a small script that posts the evidence comment with the reviewer App.

**Needs first:** the reviewer credential decision in [LOOP-SPEC.md](../../design/LOOP-SPEC.md#open-decisions).

1. Delegate review to Codex through T3 Code with only the PR number, head commit, task file and policy. Do not pass the developer's reasoning.
2. Post the returned evidence record as the reviewer identity, rechecking the head commit first.
3. Add to the review: every resolved thread has a fix or a stated reason.

**Criteria:**
- AC-01: The evidence comment is authored by the reviewer App and names the current head (AL-07).
- AC-02: A thread resolved with no fix and no reason produces `changes_requested`.
- AC-03: If Codex is unavailable, nothing is posted and the PR stays waiting.

**Verification:** Test PR; read the comment author and SHA.
