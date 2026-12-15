# Copyable prompts for T3 Code

Fill in the brackets. Claude and Codex threads should use the same repository and base branch. Claude threads use [`/factory`](../guide/03-commands-and-skills.md); Codex threads use [`$factory-*` commands](AGENT-KIT.md#codex-slash-commands). Each step names its recommended model from [MODELS.md](MODELS.md).

## The normal path

### 1) Set up (once)

**Model:** GPT-6.3 Astra at Medium for onboarding (Codex); Claude Sonnet 5.5 at High for `/factory setup`. See [model picks](MODELS.md).

```text
$factory-onboard Repo: [owner/name]. Owner: [GitHub login]. Linear: [team/project]. Mode: report-only.
Then ask a Claude thread to run /factory setup status and report the open rows with their links.
```

`/factory setup` on its own only shows status. Onboarding drafts the policy as an owner PR, and status checks the GitHub Apps afterward.

To see what is still missing, without changing anything:

```text
/factory setup status
Repo: [owner/name]. Show the open rows with their links.
```

To create the GitHub Apps one at a time (one click each), or to record an App you already made in GitHub:

```text
/factory setup apps
Repo: [owner/name]. Owner: [GitHub login]. Apps: reviewer, developer (decision is set up in the decision step).
Ask me the key location for each App before you create or import anything.
```

When every row is done, check the setup with `/factory setup verify`.

### 2) Plan (Claude)

**Model:** Claude Opus 5.5 at Medium; Fable 5.2 for long or high-risk outcomes. See [model picks](MODELS.md).

```text
/factory plan
Outcome: [what someone should be able to do].
For each task include: ID (PREFIX-NNN), scope, dependencies, risk, change_type, acceptance criteria and verification.
Tell me the decisions I must make and the first ready task.
```

### 3) Publish (Codex)

**Model:** GPT-6.2 Sol at Medium; GPT-6.3 Astra for medium or high-risk tasks. See [model picks](MODELS.md).

Preview first:

```text
$factory-coordinate [task ID] in [repository]. Linear project: [link].
Check readiness, then run $factory-publish for the same task in preview mode:
PREVIEW the Linear item and GitHub issue, check for an existing issue with this ID, and list blockers. No writes.
```

Then authorize:

```text
$factory-publish [task ID] I authorize this publish.
Create or reuse the Linear item and GitHub issue and return both links.
```

### 4) Build (Claude)

**Model:** Claude Sonnet 5.5 at High for low risk; Claude Opus 5.5 at Medium for medium risk and High for high risk. See [model picks](MODELS.md).

```text
/factory build [task ID]
Branch: [assigned branch]. Authorized: local edits, commit, push, draft PR.
```

### 5) Review (Codex reviewer)

**Model:** GPT-6.3 Astra at High, or Extra High for high-risk reviews where offered (Medium on Plus). See [model picks](MODELS.md).

**Step 1.** Open PowerShell and sign in the reviewer bot. Use the folder that holds `.secrets` (the main project folder):

```powershell
Set-Location -LiteralPath '[main project folder]'
. .\.secrets\reviewer\reviewer-auth.ps1
```

You should see `Authenticated as <bot name>[bot]`. If you see red text, stop. See [secrets and bot sign-in](RESPONSE-STANDARD.md#secrets-and-bot-sign-in).

**Step 2.** In the same window, type `codex` and press Enter.

**Step 3.** Paste this into Codex:

```text
$factory-review [URL] at head [SHA]. Post the evidence record comment only.
```

### 6) Decide (you)

Post on the pull request, with the full current head SHA:

```text
/factory approve <head SHA> <reason>
/factory reject <head SHA> <reason>
```

### 7) Ship (Codex coordinator)

**Model:** GPT-6.2 Sol at Medium. See [model picks](MODELS.md).

```text
$factory-ship [URL] at approved head [SHA]. Release target: [target]. I authorize merge and release.
```

## Any time

```text
/factory status
```

```text
/factory check [branch or files]
```

```text
/factory help what remains?
```

## When something is stuck

**Model:** GPT-6.2 Sol at Medium. See [model picks](MODELS.md).

```text
$factory-reconcile [task ID] in [repository + Linear project].
Find matching records, verify links and propose the smallest repair. Read-only.
```

For an existing codebase you don't know yet (Claude planner thread):

```text
/factory plan [requested change] in [repository].
Before planning, trace the current user action, cite source files and name the closest existing check.
```
