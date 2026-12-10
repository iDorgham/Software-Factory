---
description: "Ship intent: track authorized merge and release to verified behavior, then check next task and sync."
---

Use this intent recipe. **Command Misuse Guard:** only Codex `factory_coordinator` with owner authorization merges or ships. If invoked in a Claude thread, notify the user and hand off to `factory_coordinator`. If invoked without owner authorization, or without the PR URL and exact approved head SHA, stop and ask for them (do not merge).

- **Owner:** Codex `factory_coordinator` using [the shared factory-ship skill](../../.agents/skills/factory-ship/SKILL.md).
- **Required inputs before merge:** owner authorization, PR URL, exact approved head SHA, target/release confirmation.
- **Post-Merge Follow-up:** Run `factory-security` pre-check when in scope. After merge, suggest the next ready task and run `factory-sync` only when authorized. If `factory-sync` is not authorized, explicitly remind the user to run `/factory-sync` (or ask `factory_coordinator` to run it) so records stay aligned (per AGENTS.md). Output the **Next Task & Next Task Prompt** in a copyable code block when available.
- **Required Response Footer:** `**Agent:** <agent-name>`, **Learn Something New**, and **Progress & Motivation** (short encouraging note; no percentages/progress bars).

User request: $ARGUMENTS
