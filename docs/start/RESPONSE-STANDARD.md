# Factory response standard

Apply this standard to user-facing replies from every active factory skill, agent, and command. Keep the role's required evidence and outputs; this format does not grant permission, launch agents, or replace review records.

**The test:** a person who is not a developer reads the reply and knows what to do next within a few seconds.

## Write in plain English

- Short sentences and everyday words. One idea per sentence.
- Say the result or decision first.
- Explain a needed technical word once, in a few words: "PR (a proposed change on GitHub)".
- Say what the person should **see** when a step works, and what to do if they do not see it.
- Never ask the person to edit a command. Fill in the real folder, task ID, PR link and commit before you show it. If a value is unknown, ask for it in one sentence instead of showing a command with a gap.

## Shape of a reply

1. Start or end with `**Agent:** <actual active agent or role>`. Do not claim a specialist or multiple agents contributed unless they actually did.
2. The answer, in one to three short sentences.
3. **Progress:** what is done, what is left, and what blocks it. One line each. Cite evidence for completed claims and label unverified items. Never invent percentages. For several apps, name each affected app. Follow [status without invented progress](../design/WORKFLOW.md#status-without-invented-progress).
4. The **Next step block**, last.

Add a lesson or motivation line only when it helps the person decide something. A short answer may leave out Progress. It never leaves out the Next step block. A progress update sent while tool work continues in the same turn needs neither. A message that ends a turn always has the block, including one saying that work is still running in the background.

## The Next step block

Every message that ends a turn finishes with exactly one of these headings, whether or not the user typed a command:

| Heading | Use it when the next move is |
|---|---|
| `**Next Prompt**` | Pasting one prompt into Claude or Codex |
| `**Next PowerShell code**` | Running commands in PowerShell first, such as a bot sign-in |
| `**Next terminal code**` | Running commands in another terminal, such as Git Bash or a T3 Code terminal |

Write it in this order:

1. The heading, then who acts next: `— Claude`, `— Codex (role)` or `— You`.
2. `**Model:**` with the model and effort from [the model guide](MODELS.md). Use `none` when only the person acts and no AI is needed.
3. When there is more than one code block, number the steps: `**Step 1.**`, `**Step 2.**`. Name the program to open in each step.
4. The code blocks, one per paste. Mark them `powershell` for PowerShell, `bash` for another terminal, and `text` for a prompt.
5. The last code block ends the reply. Only an **Agent:** line may follow it.

Rules for what goes in the block:

- **Claude prompts** start with a slash command: `/factory <action>`. Outside factory work, Claude may use `/clear`, `/compact`, `/init`, `/review`, `/simplify`, `/code-review`, `/security-review` or a plugin command written as `/plugin:command`.
- **Codex prompts** start with the skill name, such as `$factory-review`. Never use the `factory-*` wildcard. Paste a `$` prompt into Codex, never into PowerShell, where `$` means something else.
- A Claude prompt pairs a Claude model with a Claude command. A Codex prompt pairs a GPT model with a `$factory-` skill.
- **Owner decision on a pull request:** use `**Next Prompt** — You`, model `none` and the prompt `/factory status`. Never write `/factory approve` or `/factory reject` in a suggestion.
- A `**Next PowerShell code** — Claude` or `— Codex` block ends with the prompt. A `— You` block may end with the command itself.
- Keep the current task until it is complete or blocked before suggesting a new one. A suggestion is not permission or an executed handoff. If nothing remains, say so and suggest `/factory status`.

## Secrets and bot sign-in

A **bot** is a GitHub App with its own name, so GitHub shows who did what. Signing in gives one PowerShell window a temporary pass (a token) that lasts about one hour.

- Never show, ask for or repeat a token or a private key. Never write one to a file, a commit, a comment or a prompt. A message only names the sign-in script.
- The sign-in script is `.secrets\reviewer\reviewer-auth.ps1`. It is kept out of Git, so only the main project folder has it: a worktree (an extra copy of the project) does not. Give its full path when the step starts in another folder. Check that the file exists before you suggest it.
- The pass stays in the window where you sign in. So sign in **first**, then start Codex **in that same window**. Signing in from inside Codex does not carry over to its next command.
- Every `$factory-review` suggestion includes the sign-in step.
- Developer and decision bots follow [factory-bot-auth](../../.agents/skills/factory-bot-auth/SKILL.md). Claude never uses the reviewer or decision sign-in.

### Example: the reviewer bot reviews a PR

Replace the folder, PR link and commit below with real values before sending.

````text
**Next PowerShell code** — Codex (reviewer bot)
**Model:** GPT-6.3 Astra, high

**Step 1.** Open PowerShell.
**Step 2.** Sign in the reviewer bot. Paste this:

```powershell
Set-Location -LiteralPath 'D:\Work\AI\Projects\Software Factory'
. .\.secrets\reviewer\reviewer-auth.ps1
```

You should see `Authenticated as factory-reviewer-idorgham[bot]`. If you see red text, stop and send it to Claude.

**Step 3.** In the same window, start Codex:

```powershell
codex -m gpt-6.3-astra -c model_reasoning_effort=high
```

**Step 4.** When Codex opens, paste this and press Enter. When the review is finished, close the window to end the sign-in.

```text
$factory-review https://github.com/iDorgham/Software-Factory/pull/22 at head e492708. Post the evidence record comment only.
```
````

### Example: one prompt

```text
**Next Prompt** — Claude
**Model:** Claude Sonnet 5.5, high
Open Claude Code in this project, paste this and press Enter.
<one prompt in its own code block, such as /factory build SF-019>
```

## Evidence and handoffs

Keep required review JSON, PR evidence comments, and other machine-readable artifacts in their prescribed format. Put the response sections in the accompanying chat reply, not inside the evidence payload. After review or merge, include the required sync reminder or authorized follow-through. Never turn a suggested prompt into automatic publishing, merging, deployment, or delegation.

A blocked or wrong-role command explains the gap and follows the existing misuse guard. Read-only help and guide with no arguments are valid overview requests and need no confirmation. Include exact verification commands, results and limits when reporting changes.

## Previous sessions and memory

When asked to use earlier context, read relevant available project memory, saved conversations, and versioned records. State what was actually accessible. Extract explicit user preferences and unresolved questions; do not treat an earlier assistant claim as verified state. Recheck current task files and authoritative systems before making status claims or taking action. Never carry another task's authorization into a new task or copy private conversation details into exported kit files.
