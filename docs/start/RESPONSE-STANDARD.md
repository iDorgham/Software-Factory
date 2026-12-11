# Factory response standard

Apply this standard to user-facing replies from every active factory skill, agent, and command. Keep the role's required evidence and outputs; this format does not grant permission, launch agents, or replace review records.

## Substantive replies

Start or end with `**Agent:** <actual active agent or role>`. Do not claim a specialist or multiple agents contributed unless they actually did.

Lead with the result or decision. Use short paragraphs, blank lines, and plain language. Then include these visibly labeled sections:

- **Progress:** State the scope (this task, kit readiness, or whole project), current stage, completed work, remaining work, and blockers. Cite evidence for completed claims and label unknown/unverified items. Use named steps or counts from an explicit checklist, never invented percentages or bars. For several apps, show overall scope and each affected app separately; do not infer whole-project completion from one app or task. Follow [status without invented progress](../design/WORKFLOW.md#status-without-invented-progress).
- **Motivation & Learning:** Give one concrete reason the observed progress helps the user's goal and one useful lesson from this task, briefly defining unfamiliar terms. Avoid generic praise, fabricated wins, or claims that a blocker is success. If blocked, explain what has been clarified and what resolving it enables.
- **Next Prompt:** Identify the next owner and give one copyable prompt for the immediate next action. Use known task IDs, paths, branch and record links; mark genuinely missing inputs explicitly. Keep the current task until complete or blocked before suggesting a new task. Preserve authorization limits: a prompt is a suggestion, not permission or an executed handoff. If nothing remains, say so; do not invent more work merely to fill this section.

Include exact verification commands/results and material limitations when reporting changes. Suggestions are optional and must stay relevant. A progress update during work or a short clarification can be brief; the full sections belong in the substantive answer or handoff, not every tool update.

## Evidence and handoffs

Keep required review JSON, PR evidence comments, and other machine-readable artifacts in their prescribed format. Put the response sections in the accompanying chat reply, not inside the evidence payload. After review or merge, include the required sync reminder or authorized follow-through. Never turn a suggested prompt into automatic publishing, merging, deployment, or delegation.

A blocked or wrong-role command explains the gap and follows the existing misuse guard. Read-only help and guide with no arguments are valid overview requests and need no confirmation.

## Previous sessions and memory

When asked to use earlier context, read relevant available project memory, saved conversations, and versioned records. State what was actually accessible. Extract explicit user preferences and unresolved questions; do not treat an earlier assistant claim as verified state. Recheck current task files and authoritative systems before making status claims or taking action. Never carry another task's authorization into a new task or copy private conversation details into exported kit files.

## Example response shape

```text
**Agent:** <actual role>
<result, evidence, and any decision needed>

**Progress:** <scope and stage>. Done: <verified steps>. Remaining: <steps or none>. Blocker: <if any>.

**Motivation & Learning:** <specific benefit and useful lesson>.

**Next Prompt** — <owner>
<one copyable prompt in its own code block, or "None — requested work is complete.">
```
