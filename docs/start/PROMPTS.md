# Copyable prompts for T3 Code

Use these in the same T3 Code project. Fill in repo/outcome/links/IDs before running. Claude and Codex should use the same repo and base branch.

> Tip: For setup/onboarding, start with `/factory-setup` (it can fill TODOs and automate safe `gh` steps with confirmation).

## Step-by-step workflow (command-first)

### 1) Setup (Claude or Codex)

```text
/factory-setup
Set up this Software Factory repo.
Repo: [path/URL]
Owner: [GitHub login]
Linear: [team/project]
Mode: report-only
Do: scan TODOs, fill confirmed policy/workflow values, automate safe gh steps, and list manual-only steps.
```

### 2) Discover (Claude, optional but useful for existing repos)

```text
Use factory-discover for [requested change] in [repository].
Trace the current user action, cite source files, and identify the closest existing check.
Give the planner verification gaps.
```

### 3) Plan (Claude)

```text
/factory-dev? (no)  Use factory-plan.
Use factory-plan for [project/repo].
Outcome: [what someone should be able to do].
Read repo instructions/specs/decisions.
Produce/update spec, design (if needed), plan, and ready task files.
For each task include: canonical ID (PREFIX-NNN), scope, dependencies, risk, change_type, acceptance criteria, and verification.
Report decisions I must make. Give Codex the plan link and first ready task.
```

### 4) Coordinate + publish preview (Codex)

```text
Use factory-coordinate and factory-publish for [task ID] in [repository].
Linear project: [link]. GitHub repo: [URL].
Review plan readiness, then PREVIEW the Linear handoff and GitHub issue (no writes).
Check for existing issue with same task ID. Return preview + blockers.
```

### 5) Publish (Codex, authorized only)

```text
Use factory-publish for [task ID] in [repository].
Authorization: explicit owner authorization granted for this publish.
Create/reuse Linear item + GitHub issue using the configured route.
Return task ID, Linear URL, GitHub issue URL, cross-links, and dedupe result.
```

### 6) Build (Claude)

```text
/factory-dev
Task: [ID and link]
Repo: [URL]
Branch: [assigned branch]
Authorized: local edits, commit, push, draft PR
Implement only this task. Run existing checks that apply. Report exact commands/results, PR URL, and head SHA.
```

### 7) Local self-check (any thread, optional)

```text
/factory-check
Run local checks for [branch/diff] in [repository].
Report exact commands, results, and skipped checks.
Do not post official review or any /factory decision comment.
```

### 8) Official review (Codex reviewer only)

```text
/factory-review
PR: [URL]
Head SHA: [SHA]
Review the current revision against acceptance criteria and policy. Post the evidence record comment only.
```

### 9) Status / sync (Codex or read-only)

```text
/factory-status
Status for [task ID] in [repository]. Linear: [link].
Report done/blocked/next action with evidence links.
```

```text
/factory-sync
Sync records for [task ID] in [repository]. Linear: [link].
Report drift between task file, Linear, GitHub issue/PR, and merge state.
```

### 10) Ship (Codex coordinator, authorized only)

```text
/factory-ship
PR: [URL]
Head SHA: [approved SHA]
Target: [release target]
Authorization: owner authorized merge/release.
Track merge/release/verification and report outcome. Remind/run sync as authorized.
```

## Owner decision (manual PR comment)

Post on the PR (full current head SHA):

```text
/factory approve <head SHA> <reason>
/factory reject <head SHA> <reason>
```

## Recovery prompts

```text
Use factory-reconcile for [task ID] in [repository + Linear project].
Find matching records, verify links, and propose the smallest repair. Read-only.
```

```text
/factory-git
status/log/diff in [repository] on [branch]. No writes.
```

## Notes

- Slash commands available in `.claude/commands`: `/factory-dev`, `/factory-build`, `/factory-check`, `/factory-git`, `/factory-review`, `/factory-ship`, `/factory-status`, `/factory-sync`, `/factory-help`, `/factory-setup`.
- Some actions are skill-name intents (no slash command file): `factory-plan`, `factory-discover`, `factory-coordinate`, `factory-publish`, `factory-reconcile`, `factory-docs`, `factory-security`, `factory-meeting`.
- If a command is ambiguous/misused, stop and ask a Yes/No confirmation before writes.


## Plain-language intents

These are plain request patterns (not installed slash commands). Prefer the slash commands above when available. If a request could mean two intents, ask which one before any write.

### status: where things stand
/factory-status (or "status: blockers for <task>...") — report done/blocked/next action with evidence links.

### plan: define the work
Use actory-plan — produce/update spec, plan, design, and ready task files (no app code changes).

### build: implement a ready task
/factory-dev or /factory-build — implement one ready task on its assigned branch.

### check: local self-check
/factory-check — run existing checks and report results; no official review comment.

### git: repository actions
/factory-git — status/diff/log/commit/push/merge with role boundaries.

### sync: find drift
/factory-sync — report drift between files/Linear/GitHub; route repairs.

### factory: help
/factory-help — explain roles/workflow/permissions from repo sources.
