---
name: factory-plan
description: Prepare or revise a Software Factory spec, technical design, development plan, and task files before implementation.
---

**Owner:** Claude (the `factory-planner` agent or a Claude thread). Codex never plans.

## When to use

A user outcome needs a spec, plan or task files, or a published task's scope must change. Use [factory-discover](../factory-discover/SKILL.md) first when the current behavior or verification path is unknown.

## Inputs

- Target repository, base branch and requested user outcome.
- The repository's instructions, current specs, past decisions, and `.factory/policy.yaml` if one exists (for the task prefix, change types and escalation list).
- The selected Linear team and project, read through the Linear MCP plugin when available.
- A discovery brief, when one was made.

## Steps

1. Read the inputs, then apply [Gate 0](#gate-0-material-gaps). Preserve the original user intent and record the outcome, scope and observable acceptance criteria with stable IDs.
2. Read the Linear team and project before drafting. Connect the plan to current work, but leave task status and publishing to Codex. If the project or team is unknown, report the exact lookup needed instead of creating a planning record.
3. Use existing document conventions. In a new repo, propose SPEC.md, PLAN.md, and one task file per reviewable change in the policy's `repository.tasks_path` (default `tasks/`). Add DESIGN.md when interfaces, data or technical tradeoffs need a decision. For a new spec in a repository with no spec format of its own, use the [spec template](SPEC-TEMPLATE.md).
4. Write each task file in the [task file format](#task-file-format). Mark a task `medium` or `high` when it touches anything on the policy's escalation list.
5. Return the plan to Codex with links to the files, the next task candidate, and any material decisions.

### Gate 0: material gaps

This is not a fixed questionnaire. A gap is material when its answer would change the scope, an acceptance criterion, a risk level, the release target or what may be written.

- Check the request, discovery brief, repository instructions, specs, decisions and policy before asking anything.
- Ask only about material gaps that those sources leave open, one question at a time. If the brief is complete, ask nothing.
- Authorization already given stays in force for what it covered. Do not ask for it again. Permission to write planning files does not extend to implementation, commits, publishing, push, merge or deployment.
- Suggest a default when the user asks or is stuck, and label it a proposal. It becomes a decision only when the user accepts it.
- If the user asks to skip questions, continue with reversible planning work and state each assumption. An unresolved product, security or authorization decision still blocks the work it affects.
- If nobody can answer in this thread, record the question as an open decision with who decides and what it blocks, and continue only the work it does not affect.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

- Spec, plan, optional design, and task files, written only when planning edits are authorized.
- A handoff to Codex: file links, the first task whose dependencies are satisfied, its verification method, and open decisions.

## Must not change

- An existing task ID. Never renumber or reuse one, even for a dropped task. See [the canonical task key](../../../docs/automation/LINEAR-HANDOFF.md#canonical-task-key).
- Application code, task status in Linear, GitHub issues or PRs.
- The policy file. Propose policy changes to the owner instead.
- A task's `risk` or `change_type` after it is merged, except through a new planning PR the owner merges. Task files are on the escalation list because the decision check trusts them for rules E1 and E2.

## Task file format

File name `<PREFIX>-<NNN>-<slug>.md` in `repository.tasks_path`. The decision check reads the front matter from the base branch.

```markdown
---
id: PREFIX-001
risk: low                 # low | medium | high
change_type: bugfix       # one of eligible.change_types, or another value that is not eligible
depends_on: []
touches: ["apps/web/**"]   # paths this task changes; leave out and it never runs in parallel
release_target: preview   # or the blocker, for example "none authorized yet"
---
# PREFIX-001 · Short title

**Outcome:** what a user can do afterwards.
**Scope:** what changes and what does not.
**Criteria:** AC-01 ... with the observable result for each.
**Verification:** the command, check or manual interaction for each criterion.
```

Read [the setup guide](../../../docs/start/SETUP.md) for onboarding, [the spec](../../../docs/design/SPEC.md) for pilot criteria, and [the policy rules](../../../docs/automation/POLICY.md) for risk and change types.

## Turn a request into a reviewable task

For an existing product, trace the current user action to the code or document that defines it. Record one observed example and the desired outcome. For a new product, describe the smallest outcome someone can try and how to recognize success.

Split tasks where each result can be verified independently. Identify which earlier task supplies each missing dependency. Example criterion for search: enter a known title, see the matching item, then enter an absent title and see the empty state. Link the intended check to that criterion. Give Codex the first task whose dependencies are satisfied.
