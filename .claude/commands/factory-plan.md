---
description: "Plan intent: define or revise factory work (new, refine, split, check) using factory-plan."
---

Use this intent recipe. If the request could mean two intents, ask which one before any write.

Read and follow [the shared factory-plan skill](../../.agents/skills/factory-plan/SKILL.md). Resolve references in that skill relative to its own directory. Keep the project's authorization and role boundaries in force.

Plan: [new, refine, split or check]. Repository: [URL]. Outcome: [what someone should be able to do]. Authorized: [which planning files you may write, or none].

- **Owner:** Claude with factory-plan, which asks only about material gaps.
- **Writes:** the authorized spec, plan, design and task files; "check" writes nothing. Do not change application code, existing task IDs, the policy file, Linear status, GitHub issues or PRs, or a merged task's risk or change type outside a planning PR the owner merges.
- **Hand off:** the Codex coordinator, with file links, the first ready task and open decisions.

User request: $ARGUMENTS