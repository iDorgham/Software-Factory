---
description: "Dev intent (/dev): implement a ready factory task using factory-develop with styled suggestions and next-task prompt."
---

Use this intent recipe. **Command Misuse Guard:** if the request is ambiguous, missing a ready task, or outside your role, notify the user clearly and ask a **Yes / No** question before any write.

Read and follow [the shared factory-develop skill](../../.agents/skills/factory-develop/SKILL.md). Keep the project's authorization and role boundaries in force.

- **Owner:** Claude (`factory-developer`) with `factory-develop`. Call `factory-verify` for isolated test/build checks when needed.
- **Required Response Footer:**
  1. `**Agent:** factory-developer` (label each agent if multiple contribute)
  2. **Suggestions** (improvements, edge cases, or follow-ups)
  3. **Next Task** (ID, title, owner) & **Next Task Prompt** in a single copyable code block
  4. **Learn Something New** (1–2 sentence practical tip)
  5. **Progress & Motivation** (`[██████░░░░] XX%` + short encouraging note)

User request: $ARGUMENTS
