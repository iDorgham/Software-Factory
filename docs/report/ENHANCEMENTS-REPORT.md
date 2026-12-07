# Software Factory audit enhancements (2026-12-05)

The folder is still not a git repo, so all changes are in the working tree at `D:\Work\AI\Projects\Software Factory`. No new agents or skills were added.

## Changed files and what each fixes

| File | Fix |
|---|---|
| `docs/automation/POLICY.md` (new) | Defines "eligible change" as rules E1-E8, the escalation triggers, and the policy version format `.factory/policy.yaml@r<revision>/<base commit SHA>`. Policy is read from the base branch only. (H1, H2, M6, M7) |
| `docs/automation/factory.policy.yaml` (new) | Versioned per-repo policy template that evidence records point to: task prefix, publishing route, identities, required checks, review round cap, eligible paths and types, escalation paths and triggers. |
| `docs/automation/AUTOMATION.md` | New "Trust boundary and identities" section: Codex writes the evidence record only; an owner-controlled GitHub Action with a GitHub App publishes `factory/decision`; approval identity is never the PR author; default route is a required check, not an approval review. Decision table uses the eligibility rules and the review round cap. New pilot cases. (H4, H5, M6) |
| `docs/automation/LINEAR-HANDOFF.md` | New "Canonical task key" section: the Git task ID is the only dedup key; marker `<!-- factory-task: SF-002 -->`, Linear and GitHub title prefix, branch `factory/SF-002-<slug>`. Linear ID is a link only. Route comes from the policy file. (H3, M7) |
| `docs/automation/PR-EVIDENCE-TEMPLATE.md` | Policy version format, identities, review round, and an E1-E8 eligibility table. (H2) |
| `.agents/skills/factory-review/SKILL.md` | Single owner of PR review, Codex `factory_reviewer` only; writes the evidence record and never publishes a check or approval. (M3, M4, H5) |
| `.agents/skills/factory-plan/SKILL.md` | Task file naming `<PREFIX>-<NNN>-<slug>.md`, canonical ID, required `risk` and `change_type`. (H3, L2) |
| `.agents/skills/factory-develop/SKILL.md` | Branch and PR naming by task ID, review round cap, Claude never runs factory-review. |
| `.agents/skills/factory-publish/SKILL.md` | Dedup only by Git task ID; route from the policy file. (H3, M7) |
| `.agents/skills/factory-coordinate/SKILL.md` | Codex only; routes review to `factory_reviewer`, does not review or publish decisions. |
| `.agents/skills/factory-ship/SKILL.md` | Codex only; ships the revision covered by the decision check or Dorgham's decision. |
| `.codex/agents/factory-reviewer.toml` | Thin pointer to the skill; read-only, writes only the evidence record. |
| `.codex/agents/factory-coordinator.toml` | Hands review to `factory_reviewer`; no review, evidence or decision publishing. |
| `AGENTS.md`, `CLAUDE.md` | Role split: Claude has plan and develop only; review belongs to Codex reviewer. |
| `README.md`, `docs/README.md`, `diagrams/README.md` | Point to the policy, trust boundary and canonical key. |
| `docs/design/WORKFLOW.md`, `SPEC.md`, `PLAN.md` | Canonical ID, eligibility, decision check, review round cap, open decisions. |
| `docs/start/SETUP.md`, `AGENT-KIT.md`, `PROMPTS.md` | Policy file setup, Claude entry points limited to plan and develop, reviewer prompts. |
| `docs/pilot/PILOT-INVENTORY.md`, `tasks/SF-001..003` | Policy file and decision identity added to the pilot tasks and acceptance. |
| `diagrams/00-software-factory-master.svg` and `.png` | 11A now "GitHub Action / Confirm automatically"; step 07 "commit and push if allowed"; step 10 asks about the policy file; footer no longer says Linear is private. PNG re-rendered from the SVG. (M5, L7) |
| `diagrams/01-overview.svg` | "Auto-approve" replaced with "Confirm policy-eligible changes"; push only if allowed. (M5) |
| `diagrams/11-issue-to-release.svg` | Step 03 owned by GitHub Action, publishes the decision. (M5) |
| `diagrams/10-traceability.svg`, `12-planning-files.svg` | Task ID examples use the `<PREFIX>-<NNN>` pattern. (L2) |

All internal Markdown links and heading anchors resolve after the changes.

## Not applied: remote tools may not write under `.claude/`

Apply these two by hand:

1. Delete the four Codex-only Claude entry points: `.claude/skills/factory-coordinate`, `.claude/skills/factory-publish`, `.claude/skills/factory-review`, `.claude/skills/factory-ship`. Only `factory-plan` and `factory-develop` should stay. (M3)
2. In `.claude/agents/factory-developer.md`, replace the last line with: "Own only the assigned feature branch and scope. Validate against the task's criteria and return evidence to Codex. Use the same draft PR for revisions. Commit, push or open a draft PR only when the caller authorizes it. Never review, confirm or approve your own change, run factory-review, merge, or deploy."

## Needs Dorgham's decision

- The policy values themselves: eligible change types and paths, size limits (15 files / 400 lines proposed), dependency updates, review round cap (5 proposed), task prefix per repo.
- Decision identity per pilot repo: a GitHub App for the `factory/decision` check (recommended), or a separate machine user for approval reviews.
- Whether Codex gets its own GitHub identity. Without it, the Action cannot tell Codex's evidence record from one written under the shared login.
- Building the owner-controlled Action. It is specified in AUTOMATION.md but not written.
- Not done (outside this pass): git init (M1), task status only in Linear (M2), T3 Code fallback (M8), "the owner" instead of "Dorgham" (L3), kit CI checks (L5, L6). The PNG was rendered with a substitute font, so its type looks slightly different from the Segoe UI original.

## Follow-up on 2026-12-06

- **M2:** Pilot task files now record dependencies and criteria without a second execution status. Linear owns execution status after a pilot project is configured.
- **M3:** The four Codex-only Claude skill entry points are outside `.claude/skills/`, archived under `.claude/retired-skills/`. Claude's discoverable skills are plan and develop. The Claude developer agent explicitly cannot review its own PR.
- **M8:** The agent kit and setup guide now describe a native Claude Code and Codex fallback that carries the same task ID, branch, PR, and current system links across sessions.
- **L3:** Current reusable docs and skills name the repository owner as the decider. The policy template leaves `owner` blank for each repository to set.

The owner-controlled GitHub Action, a distinct decision-publisher identity, per-repository policy values, kit CI checks, and a dedicated Git repository remain unimplemented. The automatic decision check described in the design is therefore a specification, not a live capability.
