---
description: "Meeting intent: run a plain-language brainstorming or planning meeting, batching all questions locally to save tokens."
---

Use this intent recipe. **Command Misuse Guard:** if the user already has a complete, unambiguous spec, ask **Yes / No** whether to skip straight to `factory-plan`.

Read and follow [the shared factory-meeting skill](../../.agents/skills/factory-meeting/SKILL.md).

- **Owner:** Claude (`factory-facilitator`) with `factory-meeting`.
- **Behavior:** Use plain, everyday language everyone understands. Collect all discovery questions in **one local batch** to save tokens, produce a **3-Line Executive Summary**, and hand off to `factory-planner`.
- **Required Response Footer:** `**Agent:** factory-facilitator`, **Learn Something New**, and **Progress & Motivation**.

User request: $ARGUMENTS
