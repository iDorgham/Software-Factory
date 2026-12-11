---
id: SF-019
risk: medium
change_type: integration
depends_on: [SF-004, SF-018]
touches: ["apps/dashboard/**", "scripts/factory-log*"]
release_target: none authorized yet
manual_test: Run the dashboard, open a test PR, and check that its step changes on screen without reloading.
---
# SF-019 · Live dashboard

**Outcome:** You open the dashboard and see what the factory is doing right now.

**Scope:** `apps/dashboard`, following [the dashboard design](../../design/LOOP-SPEC.md#dashboard). Replaces the sample data. No approve buttons that write. Depends on SF-004 for the owner's decision on live data and refresh.

1. A local server on `127.0.0.1`, port `5180`, serves the state from SF-018 and pushes updates to the page. It rejects any request whose `Host` header is not `127.0.0.1:5180` or `localhost:5180`. It rejects a WebSocket upgrade whose `Origin` is not `http://127.0.0.1:5180` or `http://localhost:5180`. It never sends a token to the browser.
2. Refresh the complete source snapshot, not only GitHub: Linear and the other sources in the read model. Each source has its own refresh interval (GitHub every 30 seconds, Linear every 60 seconds, the activity log on change) and a staleness threshold (2 intervals). A source past its threshold shows as stale.
3. Show four areas: Needs you, Now, Pipeline, History. Serve `state.json` from SF-018 unchanged at `/state`, and show each step, owner action and progress count as given. The dashboard [derives no status of its own](../../design/BACKGROUND-LOOP-SPEC.md#one-derived-state).
4. Show how old the data is. A source that fails shows as unavailable, and a quiet agent shows as "no report for N minutes". A stale or unavailable state is shown as such, never as success.
5. Keep English and Egyptian Arabic.
6. Split `App.jsx` as it is rewired; remove the fixtures and unused components.
7. Add a `scripts/factory-log.mjs` helper that agents call to report a step.

**Criteria:**
- AC-01: A change on GitHub appears within one minute (AL-12).
- AC-02: A logged step appears within five seconds (AL-12).
- AC-03: With the GitHub CLI signed out, the page says GitHub is unavailable and shows no stale success.
- AC-04: A request with a foreign `Host` header is refused, and a WebSocket upgrade with a foreign `Origin` is refused.
- AC-05: The server listens only on `127.0.0.1`, and no response contains a token. The owner checks this with `netstat -an` and by searching the responses.
- AC-06: A stale source and an unavailable source each render with their own label.
- AC-07: With the Linear connector disconnected, the Linear fields show unavailable, and the Linear refresh shows a stale label after two intervals. Both are visible on screen.
- AC-08: The response from `/state` equals `.factory/runtime/state.json`.

**Verification:** Build; run with a test PR; call the log helper; sign the CLI out; `curl -H "Host: example.com" http://127.0.0.1:5180/`, which must return a refusal; open the page from another origin and confirm the upgrade is refused; request `GET /state` and confirm the response body equals `.factory/runtime/state.json` for the same snapshot.
