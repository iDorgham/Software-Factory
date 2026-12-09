---
description: "Build intent: implement a ready factory task (task, fix, polish, maintain) using factory-develop."
---

Use this intent recipe. If the request could mean two intents, ask which one before any write.

Read and follow [the shared factory-develop skill](../../.agents/skills/factory-develop/SKILL.md). Resolve references in that skill relative to its own directory. Keep the project's authorization and role boundaries in force.

Build: [task, fix, polish or maintain]. Task: [ID and link]. Repository: [URL]. Branch: [assigned branch]. Authorized: [local edits, commit, push, draft PR].

- **Owner:** Claude with factory-develop.
- **Writes:** that task's branch and scope, and only the authorized actions. If there is no ready task, hand the request back to Codex before any edit. The one exception is a specific local edit I authorize directly here within that task's scope, which covers that edit only, with no commit, push or PR. Never review or approve your own work.
- **Hand off:** Codex, with the results per criterion, head commit, PR link if one exists and any uncommitted changes.

User request: $ARGUMENTS