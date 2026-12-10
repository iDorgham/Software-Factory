---
id: SF-006
risk: medium
change_type: styling
depends_on: [SF-005]
release_target: none authorized yet
---
# SF-006 · Build the plan, task, and progress overview

**Owner:** Claude develops; Codex reviews. **Criteria:** DB-01 through DB-04 and DB-06 through DB-12, within the approved prototype scope.

1. Implement the plan/task overview and current workflow-stage view using the approved read model.
2. Show source links, freshness, and explicit unknown/error states.
3. Show a human-decision queue with current revision and evidence. Approval controls are preview-only and must clearly say no decision is sent; live writing belongs to SF-007 after its security review.
4. Show T3 Code MCP, Linear, and GitHub connection states as not connected in this prototype. Show separate Claude Usage and Codex Usage sections with unavailable data and no invented values.
5. Present the project plan as sequential phases, from task planning through build/test, review, and approve/merge. Keep phase cards focused on phase name and status; list individual tasks in the work-items table.
6. Support English and Egyptian Arabic text direction. Use fixture data only; do not request provider credentials or claim sources are connected.
7. Keep Claude, Codex, Linear, GitHub, and T3 Code MCP connection and usage states in the persistent left panel. Remove the Studio/GitHub workspace tabs. Use two workspace controls: one opens Review pull request in a right-side dock; the other opens a split workspace with Files, Pull request, Reviews, and Comments tabs.
8. Give the task inspector enough height for decision evidence and actions. Use the diagram language with subtle texture, clearer spacing, a strong approval CTA, and reduced-motion support. Keep the navigation and connections on the physical left in both locales.
9. Make the left navigation/connection panel collapsible to icon-only mode with accessible labels/tooltips. Let the review dock close, and let the split workspace expand to fill the workspace area and restore to split view.
10. Keep MCP/provider connection rows compact and separate from the Claude/Codex token-usage group. Color the approval phase amber with a clear owner action when a decision is needed; show green automatic approval state when policy approves without owner action.
11. Put the selected pull request review in a right-side dock, showing its phase, status, revision, evidence, sources, and preview-only decision controls. The split workspace supports opening and closing multiple Files, Pull request, Reviews, and Comments tabs, plus expanding/restoring the pane. Clearly mark repository content as unavailable/sample data until GitHub is connected. Include phase, completion mark, and sample PR link with each work item, alongside agent, status, evidence, next action, source, and update time.

**Acceptance:** The project workspace presents the project heading, an equal-height phase flow from task to approve/merge, and detailed work items. Exactly two view controls appear: Review pull request opens/closes a right-side review dock; Split workspace opens a right pane with closable Files, Pull request, Reviews, and Comments tabs and a maximize/restore control. Sample repository files and evidence are clearly labeled; unavailable live GitHub data is never presented as real. All connections stay in the left panel. Left-panel icon mode works. MCP/provider rows stay compact and separate from usage rows. Owner action and completed phases are visually clear. The interface supports task selection and English/Arabic RTL switching. T3/Linear/GitHub connections are accurately shown as unavailable and usage values are not invented. Approval controls never write to GitHub in SF-006. Phase motion respects reduced-motion settings.
