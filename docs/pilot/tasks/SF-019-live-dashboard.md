---
id: SF-019
risk: medium
change_type: integration
depends_on: [SF-018]
release_target: none authorized yet
manual_test: Run the dashboard, open a test PR, and check that its step changes on screen without reloading.
---
# SF-019 · Live dashboard

**Outcome:** You open the dashboard and see what the factory is doing right now.

**Scope:** `apps/dashboard`, following [the dashboard design](../../design/LOOP-SPEC.md#dashboard). Replaces the sample data. No approve buttons that write.

1. A local server on `127.0.0.1` serves the state from SF-018 and pushes updates to the page. It rejects other `Host` headers and never sends a token to the browser.
2. Read GitHub every 30 seconds, and the activity log as soon as it changes.
3. Show four areas: Needs you, Now, Pipeline, History.
4. Show how old the data is. A source that fails shows as unavailable, and a quiet agent shows as "no report for N minutes".
5. Keep English and Egyptian Arabic.
6. Split `App.jsx` as it is rewired; remove the fixtures and unused components.
7. Add `.factory/runtime/` to `.gitignore` and a `scripts/factory-log.mjs` helper that agents call to report a step.

**Criteria:**
- AC-01: A change on GitHub appears within one minute (AL-12).
- AC-02: A logged step appears within five seconds (AL-12).
- AC-03: With the GitHub CLI signed out, the page says GitHub is unavailable and shows no stale success.
- AC-04: A request with a foreign `Host` header is refused.

**Verification:** Build; run with a test PR; call the log helper; sign the CLI out; `curl -H "Host: example.com"`.
