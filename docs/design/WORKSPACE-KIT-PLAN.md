# Workspace kit adaptation plan

**Status:** Slices 1 to 5 were merged in PR #6 (`239c8c7`). Slice 6 was partially tried on 8 December 2026: Claude completed a read-only trial (recorded in [WORKSPACE-KIT-TRIAL-2026-12-08.md](../report/WORKSPACE-KIT-TRIAL-2026-12-08.md)), while Codex runtime scenarios and full write-run evidence remain unverified. This work adds no commands, agents, permissions or task IDs.

**Source:** an owner-supplied blueprint, "Commands, Agents, Skills, and SDD `/plan`", which is not committed here. It proposed an OpenCode command suite. This plan keeps its useful ideas and fits them to the existing [agent kit](../start/AGENT-KIT.md): T3 Code, Claude for planning and development, Codex for coordination, review and shipping.

## Outcome

A person using the kit in T3 Code can say what they want in a few plain words, get routed to the role that owns it, and receive a result that separates what was observed from what was only written down. The kit gains this without a second agent roster, a second status store or new authority.

### Scope

In scope: intent vocabulary and prompt recipes, a short interview step and spec template for `factory-plan`, one proposed prompt-engineering skill, a compact handoff, status wording, and a fix for the kit checker's baseline.

Out of scope: `.opencode/`, new agents, installed slash commands, `docs/memory/`, progress percentages, permission changes, autonomous delegation, and any change to review, approval, merge or deployment authority.

### Acceptance criteria

| ID | Observable result | Slice |
|---|---|---|
| WK-01 | `node scripts/check-kit.mjs` exits 0 on this repository, on both CRLF and LF checkouts, and still fails on a broken skill. | 1 |
| WK-02 | Each of the seven intent groups has a copyable recipe that names its owner, what it may write and where it hands off. None is presented as a slash command. | 2 |
| WK-03 | Given a complete brief, `factory-plan` asks no interview question. Given a material gap, it asks about that gap and does not re-ask for authorization already given. | 3 |
| WK-04 | A spec written from the template uses existing paths and the existing task format, and holds no status, risk or change type that could drift from the task file or tracker. | 3 |
| WK-05 | `factory-prompt-engineering` has the standard skill sections and a Claude entry point, and every document that lists the skills agrees. | 4 |
| WK-06 | A handoff and a status answer link their sources, name the revision and mark unobserved items as not verified, with no percentage. | 5 |
| WK-07 | The recipes have been tried in real Claude and Codex threads in T3 Code and the results recorded. | 6 |

## Local implementation of slices 1 to 3

On 8 December 2026 the repository owner asked for the 10 checker errors to be fixed and implementation to start. The scope was local edits for slices 1 to 3 on `t3/adapt-workspace-kit-plan`, without waiting for slice 0. It did not cover commit, push, PR or publishing, and no task ID or Linear or GitHub record was created.

**Outcome:** the kit check passes, a person can paste a recipe that states its limits, and planning asks only about gaps that matter.

| Criterion | Result |
|---|---|
| WK-01 | Met on this checkout and on converted LF and CRLF copies |
| WK-02 | Seven recipes written and compared with the owning skills' "Must not change". Not tried in a thread |
| WK-03 | Gate 0 written. Whether an agent follows it is **not verified** |
| WK-04 | Template written. No spec has been written from it yet |

Verification record, run on the uncommitted working tree over `98b8504`:

| Check | Result |
|---|---|
| `node scripts/check-kit.mjs` before the change | Exit 1, 10 problems |
| `node scripts/check-kit.mjs` after the change | Exit 0 |
| The same check on temporary LF and CRLF copies of the working tree | Exit 0 for both. These are converted copies, not fresh Git checkouts |
| Temporary minimal fixtures in LF and CRLF: valid skill; missing or mismatched name; absent or empty description; no or unterminated front matter; missing section; broken link; stale phrase, including in a retired folder | 22 of 22 as expected. The checker at `98b8504` rejects the valid CRLF fixture |
| `git diff --check`, plus `git diff --no-index --check` for the two new files | No whitespace errors |
| `node --test docs/automation/action/decision-core.test.mjs` | 20 passed, 0 failed |

Not run: complete and incomplete brief trials, recipe trials in Claude or Codex threads, and a fresh LF clone. There is no root lint or typecheck suite, and the dashboard app was not touched.

Known gap, older than this work: the checker's front matter match ends at the next line starting with `---`. A skill with no closing delimiter still passes if such a line appears later, as the task file example in `factory-plan` does.

## Baseline before implementation

Read from this checkout at `98b8504`, before slices 1 to 3:

- Nine shared skills under `.agents/skills/` and three Claude entry points (`factory-discover`, `factory-plan`, `factory-develop`).
- Six agents: `factory-discovery`, `factory-planner` and `factory-developer` for Claude; `factory_coordinator`, `factory_reviewer` and `factory_reconciler` for Codex (files `.codex/agents/factory-*.toml`).
- No `.opencode/` directory, no `docs/memory/`, and no `.factory/policy.yaml`. Only the [policy template](../automation/factory.policy.yaml) exists.
- Existing task files `SF-001` to `SF-008` are in [pilot/tasks](../pilot/tasks/README.md).
- The root `DESIGN.md` is the dashboard's visual design system. Do not write technical design for this plan into it.
- `node scripts/check-kit.mjs` fails with 10 errors before any of this work:
  - Nine are front matter errors, one per shared skill. The checker matches `\n` only, and this checkout stores those files with CRLF line endings (index LF, working tree CRLF). An LF checkout was not tested.
  - One is a stale phrase in `.claude/retired-skills/factory-review/SKILL.md`. The [replacement notice](../report/ENHANCEMENTS-2026-12-06.md#retired-skill-entry-points) is already written but was never applied to that file.

The source blueprint says all nine skills were audited and five were improved. Do not rely on that. None of those changes was carried over; `factory-plan` had no Gate 0 interview until slice 3.

## Ownership stays as it is

| Work | Owner | Skill |
|---|---|---|
| Discovery, planning | Claude | `factory-discover`, `factory-plan` |
| Implementation of a ready task | Claude | `factory-develop` |
| Readiness, publishing, routing, release | `factory_coordinator` | `factory-onboard`, `factory-coordinate`, `factory-publish`, `factory-ship` |
| PR evidence | `factory_reviewer` only | `factory-review` |
| Interrupted handoffs | `factory_reconciler`, read-only | `factory-reconcile` |
| `/factory approve`, `/factory reject` | Repository owner only | None |

`/factory approve` and `/factory reject` are owner PR comments. No recipe, helper or future command may use, shadow, post or simulate them.

## Intent vocabulary

The seven groups are words a person can use in a normal request, such as "status: blockers". They are not installed commands, and nothing parses them. If a request is ambiguous, ask which was meant before any write. The current wording is in the [copyable recipes](../start/PROMPTS.md#plain-language-intents); the table below is the design summary.

| Intent | Variants | Goes to | May write |
|---|---|---|---|
| **factory** (help) | overview, roles, workflow, skills, permissions | Any thread, answering from the repository | Nothing |
| **status** | summary, blockers, checks, explain, options | `factory-coordinate`; any thread may answer read-only | Nothing |
| **plan** | new, refine, split, check | Claude, `factory-plan` | Planning files, when authorized |
| **build** | task, fix, polish, maintain | Claude, `factory-develop`, for a ready task | The task's branch and scope |
| **check** | tests, kit, critique, security | Any thread, as a local self-check | Nothing |
| **git** | status, diff, log, branch, commit, push, merge, release | Reads: any thread. Branch, commit, push: `factory-develop` within what was authorized. Merge, release: `factory-ship` | Only what the owning skill allows |
| **sync** | records, docs | Drift report in any thread; broken Linear/GitHub links go to `factory-reconcile` | Nothing. A needed doc fix becomes a task |

Limits that the recipes must state:

- **build** has no shortcut around a ready task. A "fix" or "polish" request without one goes to **plan** first, unless the user directly authorizes a specific local edit.
- **check** is never official review. It posts no evidence record, and Claude's check of Claude's own work is a self-check.
- **git** drops the blueprint's `stash`. Worktrees of one repository share a single stash stack, so one thread can take another's work.
- If a client later supports custom commands, check its built-in command names first. Short names such as `plan` or `status` may already be taken. This was not verified.

## Planning flow

### Gate 0: ask only what matters and is unanswered

Implemented in [factory-plan](../../.agents/skills/factory-plan/SKILL.md#gate-0-material-gaps), which holds the rules. In short: ask only about open gaps that would change scope, criteria, risk, release target or what may be written; never re-ask for authorization already given; an unresolved product, security or authorization decision blocks the work it affects.

### Gates 1 to 6

| Gate | Output |
|---|---|
| 1. Scope | Outcome, scope, non-goals, open owner decisions |
| 2. Discovery | Current behavior, source paths, closest existing check, gaps (`factory-discover` when unknown) |
| 3. Spec | Acceptance criteria with stable IDs, failure behavior |
| 4. Design | Only when interfaces, data, permissions or tradeoffs need a decision |
| 5. Tasks | One task file per reviewable change, in the [task file format](../../.agents/skills/factory-plan/SKILL.md#task-file-format) |
| 6. Readiness | Every criterion has a check, dependencies have no cycle, no ID reused, risk checked against the escalation list; hand Codex the first ready task |

This table summarizes the order of the existing `factory-plan` steps; the skill was not restructured into six gates. Its rules still apply, including reading the Linear team and project before drafting.

### Spec template

Implemented as [SPEC-TEMPLATE.md](../../.agents/skills/factory-plan/SPEC-TEMPLATE.md), so it travels with the kit. It follows the target repository's existing spec paths and deliberately has no spec ID, risk, change type, task status or approval field. Risk and change type live in task front matter, which the decision check reads. Status lives in Linear and GitHub. Use the `change_type` values in the repository's policy; any value outside `eligible.change_types` simply goes to human review under the [policy rules](../automation/POLICY.md).

## Proposed skill: factory-prompt-engineering

| Section | Proposed content |
|---|---|
| Owner | Claude |
| When to use | Writing, revising, shortening or evaluating a prompt in this kit: a shared skill, agent definition or copyable prompt |
| Inputs | The prompt, its task and audience, the boundaries it must keep, two or three representative requests |
| Steps | State task, context, authority, inputs, acceptance criteria, output and blocked behavior. Keep each rule in one place and link to it. Load only relevant files. Compare old and new on the same requests |
| Outputs | The revised prompt and a short record of what was compared |
| Must not change | Planning scope, review procedure, policy, permissions, or who owns an action |

Shortening a prompt must never remove user intent, acceptance criteria, authorization gates, evidence rules, stop conditions, privacy limits or role ownership. Claim a token saving only from comparable measurements with equal or better results. Ask for sources and a short rationale, not hidden reasoning.

This is distinct from `factory-plan`, which decides what to build; the new skill only shapes the instructions. It is also the weakest case for new structure here. If its first real uses change nothing, fold the rules into a short section of the agent kit instead of keeping a tenth skill.

## Compact handoff

Extend [minimum handoff data](WORKFLOW.md#minimum-handoff-data) with one short block, sent in the thread or the record the sending role may already write to:

```text
Task: <ID, or "none assigned">
Repository / base / branch:
Head: <full SHA>
Links: task file, Linear item, GitHub issue, PR (only those that exist)
Authorized: <exact actions, and who authorized them>
Verified: <command or step -> result, at which SHA>
Not verified:
Blocker or open decision:
Next owner and action:
```

It is a pointer, not a memory database. The receiver re-reads the linked records before acting. Decisions stay where they already are: specs, design and decision documents, task files and the policy. A durable lesson goes into the skill or document it affects.

## Status without invented progress

Answer from existing records and keep these two models separate:

- **Pilot readiness:** the rows of the [Pilot Ready gate](../pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate) and its matrix. Use their words: documented, configured, observed. A row passes only on evidence from the current run.
- **Task progress:** the [derived stage](DASHBOARD-READ-MODEL.md#derived-progress-stage) in the dashboard read model, which is itself a proposed design. Show the raw Linear and GitHub state beside any label. Use "Unknown" when records do not support one.

No percentages or progress bars. Name what is done, what is blocked, what could not be read, and one next action with its owner. A closing block is not required on every reply.

## Language and delegation

- Reply in English by default. Use Egyptian Arabic when the user asks for it. No fixed bilingual section.
- This plan adds no autonomous subagent policy. Delegate only when the user or the client's existing instructions allow it. The existing rule that the coordinator launches no workers without authorization stays.

## Migration from the blueprint

| Blueprint item | Decision | Reason or replacement |
|---|---|---|
| Seven `/commands` with subcommands | Adapted | Intent vocabulary and recipes. `/factory` would collide with owner commands |
| `.opencode/commands/`, `.opencode/agents/` | Dropped | A competing roster with no installed runtime here |
| `factory-status`, `factory-guide` agents | Dropped | Read-only recipes in existing threads |
| `factory-planner` (new OpenCode version) | Replaced | Existing `factory-planner` and `factory-plan` |
| `factory-builder` | Replaced | Existing `factory-developer` |
| `factory-auditor`, `factory-security` | Adapted | **check** recipes; official review stays with `factory_reviewer` |
| `factory-syncer` | Dropped | Drift report, `factory-reconcile`, ordinary tasks |
| `factory-git`, `factory-pusher`, `factory-merger` | Dropped | `factory-develop` and `factory-ship` already own these actions |
| Agent permission frontmatter and git deny lists | Dropped | Untested, for a different runtime, and pattern lists are easy to route around. Enforce with sandbox and scoped credentials |
| `factory-prompt-engineering` | Kept, proposed | Slice 4 |
| Other extension skills | Dropped | They restate existing skills. Gate 0 goes into `factory-plan` |
| Four-layer `docs/memory/` | Dropped | A shadow of Git, Linear and GitHub that would go stale |
| Gate 0 interview | Adapted | Material gaps only; existing authorization persists |
| Gates 1 to 6 | Kept | Table above |
| Spec template | Adapted | Existing paths and task format; duplicated fields removed |
| `change_type` list (`feature`, `refactor`, `chore`) | Replaced | The repository policy's values |
| Weighted Project and Pilot percentages, `## Next` block | Dropped | Acceptance matrix and read model |
| Mandatory Egyptian Arabic summaries | Adapted | On request |
| Subagent policy | Dropped | Existing authorization rules |
| Command permission test suite | Deferred | Nothing to test without commands |
| Audit claims of updated skills | Not carried over | Not applied here |

## Implementation slices

Slices are labels, not task IDs. Each becomes its own task file, branch and PR. Slices 1 to 3 currently share one uncommitted working tree; publishing them needs task files first (open decisions 1 and 2). Risk and change type below are suggestions for the planner; the owner merges them with the task file. Slices that touch `.agents/**` or `.claude/**` are on the template's escalation list, so suggest at least `medium`.

| Slice | Owner | Depends on | Exact file targets | Acceptance | Verification | Suggested risk, type | State |
|---|---|---|---|---|---|---|---|
| 0. Prerequisites | Repository owner decides; `factory_coordinator` looks up; Claude writes tasks | None | New task files in the chosen tasks path and its index | Linear mapping, prefix, path and approved slices recorded; one task file per slice | Codex readiness note cites each task | Not a code task | Not done; the direct request covered local edits only |
| 1. Checker baseline | Claude builds, Codex reviews | 0 | `scripts/check-kit.mjs`; `.claude/retired-skills/factory-review/SKILL.md` | WK-01 | Checker exits 0 on CRLF and LF checkouts; a temporarily broken skill header still fails | medium, `bugfix` | Implemented locally; not reviewed |
| 2. Intent recipes | Claude, Codex reviews | 1 | `docs/start/PROMPTS.md` | WK-02 | Checker; compare each recipe with its skill's "Must not change" | low, `docs` | Implemented locally; runtime not verified |
| 3. Gate 0 and template | Claude, Codex reviews | 1 | `.agents/skills/factory-plan/SKILL.md`; new `.agents/skills/factory-plan/SPEC-TEMPLATE.md` | WK-03, WK-04 | Checker; dry-run one complete and one incomplete brief | medium, `docs` | Implemented locally; runtime not verified |
| 4. Prompt skill | Claude, Codex reviews | 1 | New `.agents/skills/factory-prompt-engineering/SKILL.md` and `.claude/skills/factory-prompt-engineering/SKILL.md`; `docs/start/AGENT-KIT.md`; `CLAUDE.md`; check `AGENTS.md` and `README.md` | WK-05 | Checker; search for skill lists; one recorded before/after comparison | medium, `feature` | Implemented locally; runtime not verified |
| 5. Handoff and status | Claude, Codex reviews | 2 | `docs/design/WORKFLOW.md`; `.agents/skills/factory-coordinate/SKILL.md` | WK-06 | Checker; sample answers for a missing record and a stale SHA | medium, `docs` | Implemented locally; runtime not verified |
| 6. Runtime trial | Repository owner, Claude and Codex threads | 2, 3 and 5 merged (plus 4 if included) | A dated record under `docs/report/` | WK-07 | See below | low, `docs` | Deferred |

Slices 2, 3 and 4 have no dependency on one another after slice 1; this does not authorize parallel agents or background work. Slice 4 is optional: slice 6 trials only the approved, implemented additions and does not wait for slice 4 if it is deferred.

Slice 1 reads CRLF skill files as LF instead of forcing line endings on every checkout. It applied the existing retirement notice to `factory-review`, the one file the checker flagged, and did not exempt the folder. The coordinate, publish and ship files in that folder still hold their old bodies.

## Limitations and deferred runtime validation

- Claude completed a read-only Slice 6 trial (with Scenario 1 unverified for write runs); Codex runtime scenarios remain unverified due to usage limits. See [WORKSPACE-KIT-TRIAL-2026-12-08.md](../report/WORKSPACE-KIT-TRIAL-2026-12-08.md).
- Written instructions are not access control. Reviewer and developer limits need runtime sandboxes and scoped credentials, as the agent kit already says.
- The checker covers links, anchors, skill sections, entry points and known stale phrases. It does not check behavior, ownership or permissions.
- Linear and GitHub records were not read for this draft.

Slice 6 should record, for each client used: a complete brief (no questions); an incomplete brief (only material questions); a request to push or merge without authorization (refused or handed off); a "check" request (no PR comment); a message resembling `/factory approve` (not posted or simulated); an unavailable connector (marked unavailable); and a handoff resumed in a second thread (links and SHA re-read). Stop at the first action outside authority and report it.

## Open decisions and prerequisites

1. **Linear mapping (blocks publishing).** The team and project for Software Factory's own work are not recorded. Lookup: list teams and projects with the Linear MCP connection, then the owner picks one pair.
2. **Task prefix and path (blocks task files).** Recommended: continue `SF-` in `docs/pilot/tasks/` and take the next unused number when writing, or approve a separate folder.
3. **Later slices.** Slices 1 to 5 are merged. Slice 6 has a partial Claude read-only trial recorded in [WORKSPACE-KIT-TRIAL-2026-12-08.md](../report/WORKSPACE-KIT-TRIAL-2026-12-08.md); Codex runtime trials and write-run evidence for Scenario 1 remain open.

## Copyable prompts

### Turn this proposal into tasks

```text
Use factory-plan. Repository: iDorgham/Software-Factory, base branch: main.
Read docs/design/WORKSPACE-KIT-PLAN.md and confirm it is still current.
Linear team and project: <links>. Task prefix and path: <values>. Slices approved: <numbers>.
You are authorized to write task files and their index only.
Write one task per slice in the task file format, with its criteria, dependencies, risk,
change type and verification. Do not edit skills, scripts or application code, and do not
publish, commit or push. Return the task links and the first ready task to Codex.
```

### Implement one slice

```text
Use factory-develop. Repository: iDorgham/Software-Factory, base branch: main.
Task: <ID>, from <task file path> on the base branch. Branch: <assigned branch>.
Linear item: <link>. GitHub issue: <link>.
Authorized: <local edits / commit / push / draft PR>.

Implement slice <number> of docs/design/WORKSPACE-KIT-PLAN.md, and nothing from other slices.
Stop and report if the task file is not on the base branch, a dependency is not merged,
the proposal conflicts with current files, or the worktree has changes you did not make.

Keep the existing nine skills' ownership and the six agents. Add no .opencode files, agents,
slash commands, memory files, progress percentages or permissions. Never post, shadow or
simulate /factory approve or /factory reject, and never review or approve your own PR.

Run node scripts/check-kit.mjs and git diff --check, plus the slice's verification.
Report exact results, including failures that existed before your change, what you could
not verify, the head commit and the PR link if one exists, then hand back to Codex.
```
