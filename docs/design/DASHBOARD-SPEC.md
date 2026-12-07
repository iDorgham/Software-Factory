# Software Factory web dashboard specification

**Status:** Draft requirements. The owner selected the Software Factory repository and direct GitHub approval; see [design decisions](DASHBOARD-DECISIONS.md) for the reviewed security baseline and the live test-repository gate that remains before integration.
**Development method:** Spec-driven development (SDD).  
**First pilot target:** Studio, selected by the owner; current access and operational readiness still need verification.

The dashboard code belongs to the Software Factory repository. The initial tracked project is Studio; its plan and task data come from Studio's repository and connected Linear/GitHub records. The field-to-source mapping, joins, phases from the workflow diagrams, usage availability, and failure states are defined in [DASHBOARD-READ-MODEL.md](DASHBOARD-READ-MODEL.md).

Studio is an internal workspace for planning, drafting, and approving weekly social media content for small hospitality clients. Its AI-assisted team drafts, a human reviews and approves, and the client makes the final content decision. No content may be sent or published without a recorded client approval tied to the exact content revision; changing that revision invalidates the approval. This content-release gate is separate from Software Factory's approval of Studio code changes. The local dashboard prototype does not publish social content.

## User outcome

As the Software Factory owner, I can open one dashboard to see project plans, tasks, current progress, and items that need my decision. When a task requires my approval, I can review the relevant evidence and record my decision if the design and permissions authorize that action.

## Scope

### In scope

- A project overview of plans and tasks, including task ID, title, owner, dependencies, current status, and links to source records.
- A progress view grouped by the four factory phases: Plan and prepare, Development loop, Approve by policy, Ship and verify. Show the current workflow stage and evidence links such as Linear item, GitHub issue, pull request, checks, and release verification.
- A connection area for the T3 Code MCP workspace and the Linear/GitHub sources. Each connection must show its real state; the local prototype must say that integrations are not connected.
- Separate Claude Usage and Codex Usage areas. Show provider usage only when a verified source is connected; otherwise show that usage data is unavailable. Never infer provider usage from task assignment or show sample metrics as real.
- A clearly separated queue of decisions awaiting the repository owner, with the reason, current revision, and evidence needed to decide.
- A decision review experience for cases that require human approval, with approve/reject submission to GitHub as the authenticated repository owner. Preserve actor, time, target revision, and reason.
- Read-only behavior when provider data is missing or stale, with a visible last-updated time and a clear error state.

### Out of scope for the first release

- Replacing Linear as the source of task status, GitHub as the source of code/PR/check state, or the release system as the source of deployment outcome.
- Editing plans, task scope, policy, code, issues, pull requests, or release configuration from the dashboard.
- Approving, merging, or deploying automatically. Dashboard approval must remain separate from merge and deployment.
- Supporting multiple organizations or repositories before the single-project pilot is proven.

## Product acceptance criteria

| ID | Observable outcome |
|---|---|
| DB-01 | An authorized user can select the pilot project and see its plans and tasks with stable task IDs, current status, owner, dependency context, and links to their source records. |
| DB-02 | The overview shows the current workflow stage for each task using Linear and GitHub data, and does not invent or store a competing task status. |
| DB-03 | Each displayed status and decision has a source link and data freshness indicator. Missing, stale, or conflicting provider data is shown as unknown or needs attention, never as success. |
| DB-04 | The owner can find tasks awaiting a human decision and see the requested decision, current PR revision, relevant criteria/check evidence, and reason for escalation. |
| DB-05 | Only the authenticated repository owner can submit approve/reject for the current revision; the decision includes a reason, is recorded as the existing owner command in GitHub, and becomes stale after a new revision. |
| DB-06 | Dashboard access is limited to authorized users and pilot project data; unauthorized access and provider failures expose no project data and produce a useful error state. |
| DB-07 | The dashboard does not perform merges or deployments. Those remain in the repository's configured controls and release process. |
| DB-08 | The pilot can be operated and recovered using documented setup, access, failure, and verification instructions. |
| DB-09 | The owner can switch between English and Egyptian Arabic, and the dashboard applies the matching left-to-right or right-to-left layout without changing task data. |
| DB-10 | The dashboard shows the actual T3 Code MCP, Linear, and GitHub connection state, including unavailable or not configured states; it never claims a connection based on the local UI alone. |
| DB-11 | Claude Usage and Codex Usage are separate. Each shows source and freshness when available, or a clear unavailable state; the dashboard never invents or infers usage metrics. |
| DB-12 | The work items table shows task ID/title, factory phase, assigned agent, current status, check/evidence summary, source links, and last update; details remain readable on desktop and mobile. |
| DB-10 | The dashboard shows the actual T3 Code MCP, Linear, and GitHub connection state, including unavailable or not configured states; it never claims a connection based on the local UI alone. |
| DB-11 | Claude Usage and Codex Usage are separate. Each shows source and freshness when available, or a clear unavailable state; the dashboard never invents or infers usage metrics. |
| DB-12 | The work items table shows task ID/title, factory phase, assigned agent, current status, check/evidence summary, source links, and last update; details remain readable on desktop and mobile. |

## Open decisions before implementation

1. **Resolved by owner:** Dashboard code lives in the Software Factory repository; Studio remains the pilot project. Use an isolated `apps/dashboard/` folder after confirming the canonical source checkout.
2. **Proposed default:** Owner-only access for the first pilot. If broader access is needed, define roles and project boundaries before implementation.
3. **Proposed default:** Local prototype with synthetic data. Any hosted runtime requires a separate reviewed decision; no paid service is authorized.
4. **Proposed default:** Read from Linear and GitHub with narrowly scoped credentials stored server-side. Verify what access is available during onboarding; do not copy credentials into the app or browser.
5. **Resolved by owner:** The dashboard submits owner approve/reject decisions to GitHub. Follow the user-token identity, repository restriction, and current-SHA safeguards in [design decisions](DASHBOARD-DECISIONS.md); validate them before live writes.
6. **Proposed default:** Refresh on page load and on user request, with source timestamps; no background polling or webhook setup in the first pilot.
7. **Selected:** Studio is the first project used to exercise Software Factory. Its current access, task scope, and verification target still need to be checked.
8. **Open for live integration:** Which Claude and Codex usage values are wanted (session/context usage, tokens, or account billing), and which provider-authorized source exposes them? SF-006 shows unavailable states until this is resolved in SF-008.

## Non-functional requirements

- Enforce authentication and authorization on the server for every project-data request and decision action.
- Keep provider tokens out of browser code, logs, and repository files. Request only the provider permissions required for the approved features.
- Bind any decision action to the exact PR head SHA shown to the user; recheck immediately before recording it.
- Show data source and last successful refresh time; fail closed when the system cannot confirm current revision or actor authority.
- Keep an auditable record of who viewed/submitted a decision to the extent supported by the selected providers and approved privacy policy.
- Preserve English and Arabic readiness, including RTL layout, if the dashboard is exposed to Arabic-speaking operators.

## Validation approach

Validate requirements with a clickable or local prototype before selecting production architecture. Test against one pilot project using read-only provider access first. Verify the decision flow separately with a test PR only after identity, permission, hosting, and audit decisions are approved. Use synthetic or public-safe data in documentation and screenshots.
