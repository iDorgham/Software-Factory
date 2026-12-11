---
id: SF-020
risk: medium
change_type: integration
depends_on: [SF-011, SF-019]
release_target: none authorized yet
manual_test: Trigger a waiting PR and check that the pop-up appears and tells you what to do.
---
# SF-020 · Notify the owner

**Outcome:** You find out that something needs you without watching the screen.

**Scope:** Desktop notification from the dashboard, and a GitHub comment that mentions you.

1. For each waiting `Needs you` item from the SF-018 snapshot, say why it is parked, what to review or test, and the PR/issue link. When a review case applies, include the case ID.
2. Show a desktop notification once per item and commit. A new commit may notify again.
3. Post one PR comment mentioning the owner, once per item and commit. This needs the factory's own identity from SF-011, because GitHub does not notify you about your own comments.
4. Also notify when the loop stops.

**Criteria:**
- AC-01: A waiting PR produces one pop-up and one mention (AL-13).
- AC-02: Refreshing or restarting produces no duplicate.
- AC-03: If notifications are blocked in the browser, the page says so.

**Verification:** Seed a parked/waiting item in the snapshot (for example a review case, usage limit, or failed-fix stop); restart the dashboard. The mention reaches you only after SF-011.
