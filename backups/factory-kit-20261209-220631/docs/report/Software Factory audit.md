# Software Factory audit

Dec 5, 2026 · @Yasser Dorgham

The docs are clean and internally consistent, but the system's central promise, automatic confirmation of eligible PRs, rests on three things that are not defined anywhere yet: what "eligible" means, which identity confirms, and what "policy version" points to.

## What the project is

Software Factory is an operating model, not an application. It is a documentation and agent-instruction kit (49 files, no code) that defines how a request becomes a verified release: Claude plans and builds, Codex checks readiness, publishes, reviews and follows the release, Linear holds planning, GitHub holds execution, and everything runs inside T3 Code. Dorgham decides exceptions. Status per the README: ready for a pilot, nothing live yet.

| Layer | Files | Role |
| --- | --- | --- |
| Entry and instructions | `README.md`, `AGENTS.md` (Codex), `CLAUDE.md` (Claude) | Overview and per-runtime rules |
| Design | `docs/design/SPEC.md`, `WORKFLOW.md`, `PLAN.md` | Goal, acceptance criteria AC-01 to AC-05, handoffs, pilot plan |
| Automation contract | `docs/automation/AUTOMATION.md`, `LINEAR-HANDOFF.md`, `PR-EVIDENCE-TEMPLATE.md` | Decision table, dedup and retry rules, evidence record |
| Onboarding | `docs/start/SETUP.md`, `AGENT-KIT.md`, `PROMPTS.md` | New or existing repo setup, copyable prompts |
| Pilot | `docs/pilot/PILOT-INVENTORY.md`, `tasks/SF-001..003` | Candidate repos (Studio, GateFlow, DJ Assistant, Waves) and three pilot tasks |
| Skills | `.agents/skills/factory-*/SKILL.md` (6 bodies), `.claude/skills/factory-*` (6 thin pointers) | plan, develop, coordinate, publish, review, ship |
| Agents | `.claude/agents/factory-planner.md`, `factory-developer.md`; `.codex/agents/factory-coordinator.toml`, `factory-reviewer.toml` | Optional role definitions |
| Visuals | `diagrams/00` master (PNG and SVG) plus 12 focused SVGs, `assets/banner.svg` | Hand-authored diagrams |

The strongest part of the design is the evidence model: decisions are bound to a head SHA, a new push makes them stale, check publishers must be trusted, and approval, merge and deploy are separate switches. I ran a link check over every Markdown file: all internal links and heading anchors resolve.

## High severity

These block the core promise (automatic confirmation) or will produce wrong behavior on the first live run.

**H1. "Eligible change" is never defined.** The confirmation gate in `docs/automation/AUTOMATION.md:30` and `docs/design/SPEC.md:32` depends on an "eligible" change and "permitted categories" (`AUTOMATION.md:29`), but no file lists the categories, the risk tiers or the escalation triggers. `PILOT-INVENTORY.md:29` lists them as an open input. Until this exists, Codex decides eligibility by judgment on every PR, which is exactly the human-review path the system is meant to avoid. Fix: a per-repo policy file (for example `factory.policy.yaml`) with allowed path globs, change types, size limits and hard escalation triggers (auth, migrations, payments, infra, dependency majors).

**H2. "Policy version" points at nothing.** The evidence record keys on policy version (`PR-EVIDENCE-TEMPLATE.md:11`, `AUTOMATION.md:14` and `:21`, `WORKFLOW.md:25`), and a policy change is meant to invalidate evidence (`AUTOMATION.md:37`). There is no versioned policy artifact to read the version from. H1's file, committed in each target repo, gives this a real value (its commit SHA).

**H3. The task dedup key is defined two ways.** `LINEAR-HANDOFF.md:17` puts `<!-- factory-task: <linear-issue-id> -->` in the GitHub issue body, while `WORKFLOW.md:19`, `factory-publish/SKILL.md:8` and the plan skill use the stable task ID from the Git task file (for example `SF-002`). A Linear issue ID does not exist until publishing, and a re-created Linear item gets a new ID, so retries can create a second GitHub issue, which breaks AC-02. Fix: one canonical key, the Git task ID, used in the marker, the Linear item and the branch name.

**H4. The approval identity is likely the PR author.** If Claude and Codex both push and review through Dorgham's GitHub login in T3 Code, GitHub refuses the approval review (`AUTOMATION.md:36` already notes that two agents on one login are one identity). The README presents "Confirmed" as a working outcome. Fix: decide now between a GitHub App that publishes a required check, or a separate machine user for reviews, and record it in SF-001.

**H5. No trust boundary for publishing the decision.** `AUTOMATION.md:35` says the workflow that reports the decision should be owner-controlled and that approve or merge credentials stay out of the job that runs the change. But Codex runs in T3 Code on a local machine, not in CI, so any status it posts uses a token that also lives where untrusted PR content is read. A prompt-injected PR body or diff could ask the reviewer to post a passing status. Fix: Codex writes the evidence record only; a small owner-controlled GitHub Action validates the record against the head SHA and publishes the check with the App token.

## Medium severity

These are structural debt: they will not break the pilot but will cause drift as soon as a second repo adopts the kit.

**M1. The factory itself is not versioned.** I saw no `.git` folder in the project root. The system's first principle is that spec, plan and task files live in a versioned source (`WORKFLOW.md:14`, `SPEC.md:15`), and the README calls itself a "GitHub overview" (`README.md:90`). Commit it and push it to a private repo before the pilot, so skill changes are reviewable and the policy has a version.

**M2. Task state has two homes.** Task files carry a `Status:` line (`SF-001-pilot-target.md:3`, `SF-002:3`, `SF-003:3`), while `WORKFLOW.md:15` makes Linear the source of truth for readiness. Two writers, no reconciliation rule. Keep scope and criteria in Git and state only in Linear, or mark the file field as a snapshot.

**M3. All six skills are exposed to Claude, including Codex's.** `.claude/skills/` has entry points for `factory-review`, `factory-publish`, `factory-coordinate` and `factory-ship`. Nothing stops a Claude session from running `factory-review` on its own PR, which undercuts the independence rule in `factory-review/SKILL.md:10`. Ship only `factory-plan` and `factory-develop` under `.claude/skills/`.

**M4. Reviewer independence is an instruction, not a control.** `factory-reviewer.toml:5` says "Do not post, approve, merge, deploy, or edit", and `AGENT-KIT.md:35` admits it is not enforced. Enforce it in the runtime (a read-only sandbox for the reviewer and a token without write scope), or the evidence model's trust rests on prompt compliance.

**M5. Diagrams contradict the current docs.** The master diagram gives the "Approve automatically" step (11A) to "CI / VALIDATION", while the docs make Codex the decider and the repo policy the publisher. `01-overview.svg` step 07 says "Auto-approve eligible changes" without the eligibility and identity caveats. Master step 07 says "Commit and push" unconditionally, while `factory-develop/SKILL.md:8` requires authorization. All 13 diagrams predate the last doc revision and are hand-authored SVG with no source, so every doc change needs manual redrawing. Generate them from one source (Mermaid or D2) or cut the set to the master plus 2 or 3 views.

**M6. The review loop has no global bound.** `WORKFLOW.md:6` blocks after three attempts at the same failure, but a Claude and Codex exchange that produces a different finding each round never stops. Add a cap on total review rounds per PR (for example 5) that routes to Dorgham.

**M7. The publishing route is chosen in prose, not recorded.** `SETUP.md:9` and `PLAN.md:25` say to pick native Linear sync or the Ready-task publisher and never run both, but no file records which one a repo uses. If both are on, every task is duplicated. Put the route in the per-repo policy file from H1.

**M8. Single-vendor dependency on T3 Code.** The PR watcher, threads, worktrees and issue tools all assume T3 Code (`AUTOMATION.md:14`, `SETUP.md:7`). If it changes or stalls, the whole loop stops. The skills are mostly runtime-neutral already; keep one paragraph per skill on how to run it from plain Claude Code and Codex CLI.

## Low severity

| ID | Finding | Where | Fix |
| --- | --- | --- | --- |
| L1 | Private repo names and a client org are listed in a file that will live in a GitHub repo | `PILOT-INVENTORY.md:9-12` (Studio is private; Waves is under `mediabubble-adv`) | Keep the repo private, or move client details to Linear |
| L2 | Task file naming disagrees: the plan skill proposes `tasks/TASK-001.md`, the pilot uses `SF-001-pilot-target.md` | `factory-plan/SKILL.md:8`, `docs/pilot/tasks/` | Fix one pattern: `<PREFIX>-<NNN>-<slug>.md` |
| L3 | "Dorgham" is hard-coded as the decider in 10+ places, including docs meant for client repos | `README.md:50`, `SPEC.md:5`, `AUTOMATION.md:29`, skills | Use "the owner" and name the person once in the policy file |
| L4 | Studio is referenced as an example with no definition | `SPEC.md:23`, `SETUP.md:26` | One line on what Studio is, or drop it |
| L5 | Duplicate skill descriptions in `.agents/skills` and `.claude/skills` frontmatter can drift silently | all 12 `SKILL.md` files | A CI check that the descriptions match |
| L6 | No test or lint for the kit itself | whole repo | One CI job: Markdown link check (all links pass today), description sync (L5), diagram text grep for stale terms |
| L7 | The master diagram footer says "Keep private planning notes in Linear", but Linear is not a private store by default | `00-software-factory-master.svg` | Say "in the authorized system", matching `factory-publish/SKILL.md:8` |

**Already solid.** Evidence bound to head SHA with stale-on-push, trusted-publisher check records, separate approval, merge and deploy switches, report-only first, preview before every external write, explicit recovery for half-finished links, and "shipped means verified on target". These are the parts most homegrown agent pipelines get wrong, and they are right here.

## Could not verify

- **Runtime discovery.** Whether Claude Code honors the `skills:` field in `.claude/agents/*.md`, and whether Codex accepts `name`, `description` and `developer_instructions` in `.codex/agents/*.toml` and reads `.agents/skills/`. I read the files, not a live session.
- **Git state.** The folder listing showed no `.git`; a hidden or protected one would not appear, so confirm with `git status`.
- **The 11 focused diagrams.** I read the text of the master SVG and `01-overview.svg` only; the other 11 SVGs and the master PNG were not checked line by line.
- **External facts.** The pilot inventory's claims about the four GitHub repos, Linear search results and T3 Code features were not re-checked; this audit was read-only and offline.

## Suggested fix order

1. Commit the kit to a private repo (M1).
2. Write the per-repo policy file: eligible categories, escalation triggers, required checks, publishing route, review cap, owner (H1, H2, M6, M7, L3).
3. Pick the confirming identity, a GitHub App or a machine user, and record it in SF-001 (H4).
4. Make the Git task ID the only dedup key (H3) and move state to Linear (M2).
5. Move decision publishing into an owner-controlled Action and trim Claude's skills to plan and develop (H5, M3, M4).
6. Regenerate diagrams from one source and add the kit CI job (M5, L5, L6).
