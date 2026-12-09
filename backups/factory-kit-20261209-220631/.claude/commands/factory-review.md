---
description: "Review intent: route a PR revision to Codex factory_reviewer for an evidence record."
---

Use this intent recipe. **Command Misuse Guard:** Claude never runs `factory-review` or approves PRs. If invoked in a Claude thread, notify the user and hand off to Codex `factory_reviewer` with the PR URL and head SHA.

- **Owner:** Codex `factory_reviewer` using [the shared factory-review skill](../../.agents/skills/factory-review/SKILL.md).
- **Required Response Footer:** `**Agent:** <agent-name>`, **Learn Something New**, and **Progress & Motivation**.

User request: $ARGUMENTS
