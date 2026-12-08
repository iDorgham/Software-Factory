# Spec template

Used by [factory-plan](SKILL.md). Copy the block below into the spec file and delete the sections that do not apply.

- **Where it goes:** follow the repository's existing spec paths. In a new repository use `SPEC.md`, with `PLAN.md`, `DESIGN.md` when needed, and task files in the policy's `repository.tasks_path` (default `tasks/`). Do not add technical design to an existing `DESIGN.md` that serves another purpose, such as a visual design system.
- **What stays out:** spec ID, risk, change type, task status and approval. Risk and change type live only in the front matter of each [task file](SKILL.md#task-file-format), which the decision check reads. Task status lives in Linear, while GitHub carries issue, PR, check, and merge state. The `Status` line below describes this document, not the work.

```markdown
# <Feature title>

**Status:** Draft | Proposed | Superseded by <link>

## Outcome
Problem, who it affects, and what they can do afterwards.

## Decisions from the request
| Question | Answer | Source (user, accepted proposal, or repository file) |
|---|---|---|

## Scope and non-goals

## Current behavior and verification
Observed at revision <SHA>. Source paths, existing check and its result, gaps.
For a new product, say that nothing exists yet.

## Acceptance criteria
| ID | Observable behavior | Verification | Task |
|---|---|---|---|
| AC-01 | Given ..., when ..., then ... | Command or manual step | <task link> |

## Failure behavior and guardrails
Empty and invalid input, permissions, rollback.

## Design and decisions
Include only when needed, or link the design file.

## Open decisions
Each with the person who decides and what it blocks.
```
