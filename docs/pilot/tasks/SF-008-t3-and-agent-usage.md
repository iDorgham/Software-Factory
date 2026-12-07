---
id: SF-008
risk: high
change_type: integration
depends_on: [SF-004, SF-005, SF-006]
release_target: none authorized yet
---
# SF-008 · Connect T3 Code MCP and agent usage

**Owner:** Repository owner approves access; Claude develops; Codex reviews. **Criteria:** DB-10 and DB-11.

1. Verify the supported T3 Code MCP connection mechanism for a standalone dashboard server; do not expose MCP credentials or invoke tools from browser code.
2. Define whether Claude and Codex usage means session/context use, tokens, or account billing, and identify an authorized source for each value.
3. Design server-side connection storage, identity checks, minimum permissions, refresh behavior, and disconnection/error handling. Do not add a paid service or new database without separate approval.
4. Implement source-backed states for T3 Code MCP, Linear, and GitHub. Display agent usage only when provider data is available, with metric, period, source, and last-updated time.
5. Verify wrong identity, expired/revoked credentials, provider outage, and absent usage permission. Unavailable data must remain visibly unavailable.

**Acceptance:** Connection indicators reflect observed provider state, not UI configuration alone. Claude and Codex usage values are sourced, labeled, and fresh; when unavailable, the dashboard shows no numeric estimate. No credential is exposed to the browser or written to logs.
