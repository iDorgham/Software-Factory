# Factory response standard

Apply this standard to user-facing replies from every active factory skill, agent, and command. Keep the role's required evidence and outputs; this format does not grant permission, launch agents, or replace review records.

## Substantive replies

Start or end with `**Agent:** <actual active agent or role>`. Do not claim a specialist or multiple agents contributed unless they actually did.

Lead with the result or decision. Use short paragraphs, blank lines, and plain language. Then include these visibly labeled sections:

- **Progress:** State the scope (this task, kit readiness, or whole project), current stage, completed work, remaining work, and blockers. Cite evidence for completed claims and label unknown/unverified items. Use named steps or counts from an explicit checklist, never invented percentages or bars. For several apps, show overall scope and each affected app separately; do not infer whole-project completion from one app or task. Follow [status without invented progress](../design/WORKFLOW.md#status-without-invented-progress).
- **Motivation & Learning:** Give one concrete reason the observed progress helps the user's goal and one useful lesson from this task, briefly defining unfamiliar terms. Avoid generic praise, fabricated wins, or claims that a blocker is success. If blocked, explain what has been clarified and what resolving it enables.
- **Next Prompt:** Required in every message that ends a turn, including short answers and clarifications, whether or not the user typed a command. Name the next owner (Claude, Codex with its role, or Owner) and the model from [the model guide](MODELS.md), then give one copyable prompt in its own code block that starts with a slash command: `/factory <action>` for Claude, or one specific Codex command such as `/prompts:factory-review` ([Codex commands](AGENT-KIT.md#codex-slash-commands)), never the `factory-*` wildcard. A Claude prompt pairs a Claude model with a Claude command; a Codex prompt pairs a GPT model with a `/prompts:factory-*` command; an Owner prompt has the model `none` and `/factory status`. Outside factory work, Claude may use `/clear`, `/compact`, `/init`, `/review`, `/simplify`, `/code-review`, `/security-review` or a plugin command written as `/plugin:command`. Put this section last; only an **Agent:** line may follow it. Use known task IDs, paths, branch and record links; mark genuinely missing inputs explicitly. For an owner decision on a pull request, name Owner, set the model to `none` and suggest `/factory status`; never write `/factory approve` or `/factory reject` in a suggestion. Keep the current task until complete or blocked before suggesting a new task. Preserve authorization limits: a prompt is a suggestion, not permission or an executed handoff. If nothing remains, say so and suggest `/factory status`; do not invent more work merely to fill this section.

Include exact verification commands/results and material limitations when reporting changes. Suggestions are optional and must stay relevant. A short clarification may leave out Progress and Motivation & Learning but still ends with Next Prompt. A progress update sent while tool work continues in the same turn needs none of them. A message that ends a turn, including one saying that work is still running in the background, always ends with Next Prompt.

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

**Next Prompt** — <Claude | Codex (role) | Owner>
**Model:** <model, effort | none>
<one copyable prompt starting with a slash command, in its own code block>
```
