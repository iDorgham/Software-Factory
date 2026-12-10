---
id: SF-021
risk: low
change_type: tests
depends_on: [SF-010, SF-019]
release_target: none authorized yet
---
# SF-021 · Browser tests that replace manual testing

**Outcome:** CI clicks through the dashboard, so fewer changes need you to try them.

**Scope:** Browser tests for the dashboard's main paths, run in CI with a screenshot attached to the run.

1. Cover: the page loads, a waiting item appears, a step change appears, Arabic layout switches.
2. Run them in CI against sample state, with no live GitHub access.
3. Upload screenshots as a CI artifact so the reviewer can look at them.

**Criteria:**
- AC-01: Breaking the Needs you list turns CI red.
- AC-02: Every run keeps a screenshot.

**Verification:** Throwaway PR that hides the list. Afterwards, the owner may untick HR-06 for covered screens.
