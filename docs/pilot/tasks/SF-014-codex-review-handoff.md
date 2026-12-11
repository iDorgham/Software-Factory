---
id: SF-014
risk: high
change_type: integration
depends_on: [SF-011]
touches: ["scripts/factory-evidence*", ".agents/skills/factory-review/**", ".codex/agents/factory-reviewer.toml"]
release_target: none authorized yet
---
# SF-014 · Automatic Codex review

**Outcome:** The Claude thread requests a Codex review and the evidence appears on the PR without the owner moving anything.

**Scope:** `factory-review`, the reviewer agent, and a small script that posts the evidence comment with the reviewer App.

**Needs first:** the reviewer credential decision in [LOOP-SPEC.md](../../design/LOOP-SPEC.md#open-decisions).

**Known risk:** on one machine, the developer agent may be able to read the reviewer key, and a developer that holds it could post evidence as the reviewer. Until the key is moved to a GitHub Actions secret that only the reviewer job uses, this task does not close that risk. The owner accepts it or chooses the Actions option.

1. Delegate review to Codex through T3 Code with only the PR number, head commit, task file, policy, and the PR's review threads and check results. Do not pass the developer's reasoning.
2. Validate the returned record before posting: schema, repository, PR number, task ID, policy version, and `head_sha` must match a fresh read of the PR. A mismatch posts nothing.
3. Post the record as the reviewer identity, rechecking the head commit immediately before.
4. A resolved thread counts as addressed only if it has a fix commit or a stated reason. A resolved thread with neither returns `changes_requested`.
5. Pick the review model by risk, and ask for an independent second opinion on design, login, secrets, payments, data, or risky architecture, as in [which model does what](../../design/BACKGROUND-LOOP-SPEC.md#which-model-does-what). A disagreement goes to the owner. The second opinion is independent analysis only (never a review of Claude-built code) and is never posted as evidence.

**Criteria:**
- AC-01: The evidence comment is authored by the reviewer App and names the current head (AL-07).
- AC-02: A seeded thread resolved with no fix and no reason produces `changes_requested`, and the comment says so.
- AC-03: With Codex unavailable, nothing is posted and the PR stays waiting.
- AC-04: A returned record for another head SHA or another PR is rejected and nothing is posted.
- AC-05: The developer agent cannot post as the reviewer, or the owner records the accepted risk above.

**Verification:** Test PR per criterion. Read the comment author and SHA with `gh api repos/iDorgham/Software-Factory/issues/<n>/comments`.
