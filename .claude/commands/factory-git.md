---
description: "Git intent: repository actions (status, diff, log, branch, commit, push, merge, release) with owner boundaries."
---

Use this intent recipe. If the request could mean two intents, ask which one before any write.

Git: [status, diff, log, branch, commit, push, merge or release] in [repository], target [branch or PR]. Authorized: [exact actions].

- **Owner:** any thread for status, diff and log; Claude with factory-develop for branch, commit and push; the Codex `factory_coordinator` with factory-ship for merge and release.
- **Writes:** only the authorized action, and only from its owning role. Never force-push, reset or rewrite history unless Authorized names it. Preserve work you did not make, and do not use stash, which every worktree of a repository shares.
- **Hand off:** if this thread does not own the action, name the owner and give the branch and head commit instead of running it.

User request: $ARGUMENTS