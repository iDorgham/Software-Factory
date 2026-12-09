---
description: "Ship intent: track authorized merge and release to verified behavior, then check next task and sync."
---

Use this intent recipe. **Command Misuse Guard:** only Codex `factory_coordinator` with owner authorization merges or ships. If invoked without authorization or in a Claude thread, notify the user and ask a **Yes / No** question or hand off to `factory_coordinator`.

- **Owner:** Codex `factory_coordinator` using [the shared factory-ship skill](../../.agents/skills/factory-ship/SKILL.md).
- **Post-Merge Loop:** Run `factory-security` pre-check, trigger `factory-sync` after merge, and output the **Next Task & Next Task Prompt** in a copyable code block.
- **Required Response Footer:** `**Agent:** factory_coordinator`, **Learn Something New**, and **Progress & Motivation**.

User request: $ARGUMENTS
