---
name: factory-prompt-engineering
description: Write, revise, shorten, or evaluate prompts in the Software Factory kit without weakening ownership, authorization, or evidence rules.
---

**Owner:** Claude.

## When to use

Writing, revising, shortening, or evaluating a prompt in this kit: a shared skill, agent definition, or copyable prompt.

## Inputs

- The prompt to write or revise, its task and audience, and the boundaries it must keep.
- Two or three representative requests (including edge cases or out-of-authority requests).

## Steps

1. State the task, context, authority, inputs, acceptance criteria, output format, and blocked behavior explicitly.
2. Keep each rule in one place and link to it instead of duplicating it across files.
3. Load only relevant files so context stays focused.
4. When shortening a prompt, never remove user intent, acceptance criteria, authorization gates, evidence rules, stop conditions, privacy limits, or role ownership.
5. When revising or shortening an existing prompt, compare the old and new prompts on the same representative requests; claim a token saving only from comparable measurements with equal or better results. When writing a new prompt, record the representative requests used as the baseline and do not invent a prior comparison. When evaluating an existing prompt without editing it, test it against the representative requests and record findings and recommendations.
6. Ask for sources and a short rationale, not hidden reasoning.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

- For writing, revising, or shortening: the prompt and a short record of the comparison or baseline on the representative requests.
- For evaluation-only requests: findings and recommendations on the representative requests, with no prompt edit.

## Must not change

- Planning scope, review procedure, policy, permissions, or who owns an action.
- Any rule in [the agent kit](../../../docs/start/AGENT-KIT.md) or [the workflow](../../../docs/design/WORKFLOW.md).
