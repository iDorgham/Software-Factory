# Copyable prompts for T3 Code

Fill in the brackets. Claude and Codex threads should use the same repository and base branch. Claude threads use [`/factory`](../guide/03-commands-and-skills.md); Codex threads use skill names.

## The normal path

### 1) Set up (once)

```text
Run factory-onboard for this repository. Repo: [owner/name]. Owner: [GitHub login]. Linear: [team/project]. Mode: report-only.
Then run /factory setup status and report the open rows with their links.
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

```text
/factory plan
Outcome: [what someone should be able to do].
For each task include: ID (PREFIX-NNN), scope, dependencies, risk, change_type, acceptance criteria and verification.
Tell me the decisions I must make and the first ready task.
```

### 3) Publish (Codex)

Preview first:

```text
Use factory-coordinate and factory-publish for [task ID] in [repository]. Linear project: [link].
PREVIEW the Linear item and GitHub issue, check for an existing issue with this ID, and list blockers. No writes.
```

Then authorize:

```text
Use factory-publish for [task ID]. I authorize this publish.
Create or reuse the Linear item and GitHub issue and return both links.
```

### 4) Build (Claude)

```text
/factory build [task ID]
Branch: [assigned branch]. Authorized: local edits, commit, push, draft PR.
```

### 5) Review (Codex reviewer)

```text
Use factory-review for PR [URL] at head [SHA]. Post the evidence record comment only.
```

### 6) Decide (you)

Post on the pull request, with the full current head SHA:

```text
/factory approve <head SHA> <reason>
/factory reject <head SHA> <reason>
```

### 7) Ship (Codex coordinator)

```text
Use factory-ship for PR [URL] at approved head [SHA]. Release target: [target]. I authorize merge and release.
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

```text
Use factory-reconcile for [task ID] in [repository + Linear project].
Find matching records, verify links and propose the smallest repair. Read-only.
```

For an existing codebase you don't know yet (Claude planner thread):

```text
/factory plan [requested change] in [repository].
Before planning, trace the current user action, cite source files and name the closest existing check.
```
