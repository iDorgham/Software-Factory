# 4. Dashboard

The dashboard is a **local prototype** in [`apps/dashboard`](../../apps/dashboard/). It shows how the factory workflow can be visualized, but it is **not connected** to Linear, GitHub, T3 Code MCP, or provider usage APIs.

> **Safety:** Do not treat dashboard values as live records. Do not expose the prototype to a network, tunnel it, or add real credentials/project data to it.

## What it covers

The prototype demonstrates the dashboard surfaces described in [docs/design/DASHBOARD-SPEC.md](../design/DASHBOARD-SPEC.md):

| Surface | What you see |
|---|---|
| **Project overview** | Sample project, phases, and task counts. |
| **Work items table** | Task ID/title, phase, assigned agent, status, check/evidence summary, source links, last update. |
| **Review / decision dock** | Selected task details: phase, status, agent, revision, dependency, evidence, and sample sources. |
| **Approvals queue** | Tasks that need owner decision (sample). |
| **Connections area** | T3 Code MCP / Linear / GitHub shown as not connected (prototype). |
| **Usage areas** | Claude Usage and Codex Usage shown as unavailable (no invented metrics). |
| **Language/layout** | English and Egyptian Arabic toggle; Arabic uses RTL layout while keeping navigation stable. |

## How to run locally

From the project root:

```bash
cd apps/dashboard
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build:

```bash
npm run build
npm run preview
```

Both dev/preview bind to `127.0.0.1` (local machine only).

## How to use the prototype

1. **Select a work item** (mouse or keyboard Tab + Enter) to open its details in the review dock.
2. **Open Approvals** to see items waiting for an owner decision.
3. **Approve / Reject** opens a preview message only — nothing is sent to GitHub.
4. **Reload sample data** updates the "Sample view loaded at" time (selection/filters stay); it does not re-read fixtures.
5. **Switch language** (English / Egyptian Arabic) to verify RTL/LTR behavior.
6. **Open split workspace** (when available in UI) to inspect tabs/panels; close it before using header buttons on narrow screens.

## Data and freshness behavior

- All data comes from fixtures in `apps/dashboard/src/App.jsx`.
- No provider is contacted; nothing is stored.
- Missing commit shows as **Unknown** (never as PR number).
- Linear state can show **Unknown / not connected**.
- Stale test results show as **Needs attention** and are not counted as success.
- Source links open local sample previews, not real GitHub/Linear.

## Dashboard commands / controls (UI)

| Control | Effect |
|---|---|
| Expand/collapse left panel | Shows nav/icons; icons keep accessible names/tooltips. |
| Language toggle | Switches English ↔ Egyptian Arabic and layout direction. |
| Reload sample data | Updates sample load time (fixtures are not re-read). |
| Approve / Reject (preview) | Shows preview dialog; records nothing; Esc closes and returns focus. |
| Split workspace / tabs | Preview workspace tabs (prototype behavior). |

## Design and spec references

- [Dashboard spec](../design/DASHBOARD-SPEC.md)
- [Dashboard decisions](../design/DASHBOARD-DECISIONS.md)
- [Dashboard read model](../design/DASHBOARD-READ-MODEL.md)
- [Dashboard concept v2](../design/dashboard-concept-v2.png)
- [Dashboard app README](../../apps/dashboard/README.md)

## Known prototype limits

- No authentication/authorization (DB-06 not met by prototype).
- No live Linear/GitHub/T3 MCP reads.
- No real approval write path.
- No automated dashboard test suite in the prototype.
- Usage metrics are unavailable by design unless a verified source is connected.

## Before making it live (future)

A live dashboard needs separate reviewed work for: auth/session/CSRF, owner identity checks, exact-SHA recheck before write, GitHub App permissions, hosting/secret storage, audit logging, and test-repository validation. See [Dashboard decisions](../design/DASHBOARD-DECISIONS.md).
