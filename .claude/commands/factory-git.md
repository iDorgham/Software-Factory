---
description: "Git intent: repository actions (status, diff, log, branch, commit, push, merge, release) with security checks and post-merge next task."
---

Use this intent recipe. **Command Misuse Guard:** if the request could mean two intents or crosses an owner boundary, notify the user and ask a **Yes / No** question before any write.

Git: [status, diff, log, branch, commit, push, merge or release] in [repository], target [branch or PR]. Authorized: [exact actions].

- **Owner:** any thread for status, diff and log; Claude (`factory-developer`) with `factory-develop` for branch, commit and push; Codex (`factory_coordinator`) with `factory-ship` for merge and release.
- **Writes:** only the authorized action, and only from its owning role. Never force-push, reset or rewrite history unless Authorized names it. Preserve work you did not make, and do not use stash, which every worktree of a repository shares.
- **Hand off:** if this thread does not own the action, name the owner and give the branch and head commit instead of running it.
- **Pre-Push & Repo Health:** Call `factory-security` (secret/API-key scan + `node scripts/check-kit.mjs`) and `factory-docs` (doc drift check) before pushing or merging when those checks are in scope.
- **Post-Merge Follow-up:** After a merge, suggest the next ready task (via `factory-coordinate` / Linear / task files) and run `factory-sync` only when the Authorized actions name it.
- **Required Response Footer:**
  1. `**Agent:** <agent-name>`
  2. **Repo Health & Security Suggestions** (docs updates, branch protection, exposed API keys/secrets)
  3. **Post-Merge Next Task & Prompt** (when merging and when authorized, in a single copyable code block)
  4. **Learn Something New** (1–2 sentence practical tip)
  5. **Progress & Motivation** (short encouraging note; do not use percentages or progress bars)

User request: $ARGUMENTS
