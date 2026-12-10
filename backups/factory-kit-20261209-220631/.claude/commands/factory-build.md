---
description: "Build intent: implement a ready factory task (task, fix, polish, maintain) using factory-develop."
---

Use this intent recipe. **Command Misuse Guard:** if the request is ambiguous, missing a ready task, or outside your role, notify the user clearly and ask a **Yes / No** question before any write.

Read and follow [the shared factory-develop skill](../../.agents/skills/factory-develop/SKILL.md). Resolve references in that skill relative to its own directory. Keep the project's authorization and role boundaries in force.

Build: [task, fix, polish or maintain]. Task: [ID and link]. Repository: [URL]. Branch: [assigned branch]. Authorized: [local edits, commit, push, draft PR].

- **Owner:** Claude (`factory-developer`) with `factory-develop`. Call `factory-verify` for isolated test/build checks when needed.
- **Writes:** that task's branch and scope, and only the authorized actions. Never review or approve your own work.
- **Hand off:** Codex, with the results per criterion, head commit, PR link if one exists, and any uncommitted changes.
- **Required Response Footer:**
  1. `**Agent:** factory-developer` (label each agent if multiple contribute)
  2. **Suggestions** (code quality, edge cases, or follow-ups)
  3. **Next Task** (ID, title, owner) & **Next Task Prompt** in a single copyable code block
  4. **Learn Something New** (1–2 sentence practical tip)
  5. **Progress & Motivation** (`[██████░░░░] XX%` + short encouraging note)

User request: $ARGUMENTS
