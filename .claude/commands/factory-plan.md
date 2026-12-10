---
description: "Plan intent (/plan): prepare spec, design, plan, and task files using factory-plan, with app idea and functionality improvements."
---

Use this intent recipe. **Command Misuse Guard:** if the request is still a raw idea or needs stakeholder alignment, offer to run `factory-meeting` first with a **Yes / No** question.

Read and follow [the shared factory-plan skill](../../.agents/skills/factory-plan/SKILL.md). Resolve references in that skill relative to its own directory.

- **Owner:** Claude (`factory-planner`) with `factory-plan` (and `factory-discovery` when existing behavior is unknown).
- **Required Response Sections:**
  1. `**Agent:** factory-planner`
  2. **App Idea & Functionality Improvements** (proactive product, UX, or architecture suggestions)
  3. **Learn Something New** (1–2 sentence practical tip)
  4. **Progress & Motivation** (`[██████░░░░] XX%` + short encouraging note)

User request: $ARGUMENTS
