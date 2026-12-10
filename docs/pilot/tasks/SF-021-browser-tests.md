---
id: SF-021
risk: low
change_type: tests
depends_on: [SF-010, SF-019]
release_target: none authorized yet
---
# SF-021 · Browser tests that replace manual testing

**Outcome:** CI clicks through the dashboard, so fewer changes need you to try them.

**Scope:** Browser tests for the four flows below, run in CI against committed fixtures, with a screenshot attached to the run.

1. Commit fixtures under `apps/dashboard/fixtures/`: a state file with one waiting item, one running task and one stale source. The dashboard reads the fixture when `FACTORY_FIXTURE=1` is set. CI sets that variable and never contacts GitHub or Linear.
2. Cover four flows: the page loads, a waiting item appears, a step change appears, and the Arabic layout switches to right-to-left.
3. Each flow fails CI when its behavior breaks.
4. Upload screenshots as a CI artifact so the reviewer can look at them.

**Criteria:**
- AC-01: Breaking any one of the four flows turns CI red. The owner checks each with a throwaway PR.
- AC-02: Every run keeps a screenshot of each flow.
- AC-03: CI runs without any provider credentials.

**Verification:** Throwaway PRs that break each flow in turn. Afterwards, the owner may untick HR-06 only when every manual_test step is covered by a flow.
