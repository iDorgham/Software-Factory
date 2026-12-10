---
description: "Pre-merge gate: check if a PR needs human checkup or is ready for manual merge (with fresh screenshot evidence when UI changed)."
---

Use this intent recipe. **Command Misuse Guard:** if PR/task/head SHA is missing, or if user asks to auto-merge/approve, ask a **Yes / No** question before any write.

Read and follow [the shared factory-premerge skill](../../.agents/skills/factory-premerge/SKILL.md).

- **Owner:** `factory-premerge` (read-only aggregator). May call `factory-verify`, `factory-security`, `factory-docs`.
- **Decision:** return `BLOCK`, `WARN`, or `READY_FOR_MANUAL_MERGE` for the current head SHA only.
- **Screenshot rule (UI changes):** required. Fresh evidence only (`captured_at_utc` within 2 hours before check, not before head commit, bound to current head SHA). Auto-capture may collect/commit screenshots and a manifest only when explicitly authorized; the PR evidence comment stays with Codex `factory_reviewer` (Claude must not post the evidence record).
- **Required Response Footer:** `**Agent:** factory-premerge`, **Learn Something New**, and **Progress & Motivation** (short encouraging note; no percentages/progress bars).

User request: $ARGUMENTS
