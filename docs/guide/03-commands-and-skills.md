# 3. Commands and skills

There is one command, `/factory`. The first word says what you want.

## The command

| You type | What happens | Who does it |
|---|---|---|
| `/factory` | Menu and your next step | this thread, read-only |
| `/factory help what remains?` | Answers from the repository files | this thread, read-only |
| `/factory setup` | Connects GitHub, Linear, T3 Code and the policy; asks before each write | this thread; publishing goes to Codex |
| `/factory plan <goal>` | Turns the goal into a spec, plan and ready tasks | Claude planner |
| `/factory build SF-013` | Builds that task on its branch | Claude developer |
| `/factory check` | Runs tests, security and docs checks on your own work | this thread, writes nothing |
| `/factory status` | Done, blocked, next, and any records that disagree | read-only |
| `/factory review <PR>` | Official review of the current commit | Codex reviewer only |
| `/factory ship <PR> <SHA> <release target>` | Merges and releases, with your authorization | Codex coordinator only |

If your client does not list the command, say `Read .claude/commands/factory.md and run: <action>`. Codex threads use `/prompts:factory-*` commands ([install them](../start/AGENT-KIT.md#codex-slash-commands)), or the skill names below if a command is missing.

`/factory approve <SHA> <reason>` and `/factory reject <SHA> <reason>` look similar but are different: they are comments **only the owner** posts on a GitHub pull request.

## Safety

- Anything unclear gets a Yes / No question before a write.
- Commit, push, draft PR, merge and deploy are separate permissions.
- Claude never reviews or approves its own work.
- A self-check is not a review.

## Skills

The command loads these. Each lives in `.agents/skills/<name>/SKILL.md`.

| Skill | Owner | Purpose |
|---|---|---|
| `factory-setup` | Claude or Codex | Guided setup |
| `factory-meeting` | Claude | Turn a rough idea into clear requirements |
| `factory-discover` | Claude | Read existing code before planning |
| `factory-plan` | Claude | Spec, plan and task files |
| `factory-develop` | Claude | Build or fix a ready task |
| `factory-docs` | Claude | Find and fix outdated docs |
| `factory-security` | Claude | Check for secrets and risky permissions |
| `factory-prompt-engineering` | Claude | Improve prompts without weakening rules |
| `factory-bot-auth` | Claude (setup and login only); Codex reviewer login for `factory-review` | Authenticate a GitHub App bot without exposing its key |
| `factory-onboard` | Codex coordinator | Prepare a repository for a pilot |
| `factory-coordinate` | Codex coordinator | Check readiness and route work |
| `factory-publish` | Codex coordinator | Create or reuse the Linear item and GitHub issue |
| `factory-reconcile` | Codex reconciler | Diagnose missing or duplicate records |
| `factory-review` | Codex reviewer | Post the evidence record for a pull request |
| `factory-ship` | Codex coordinator | Follow merge and release to verified behavior |

## Agents

| Agent | Role |
|---|---|
| Claude `factory-planner` | Meeting, discovery, issue triage and planning |
| Claude `factory-developer` | Builds on the assigned branch |
| Claude `factory-verify` | Runs tests and checks each acceptance criterion |
| Claude `factory-setup` | Runs `/factory setup` (status, apps, login, decision, verify) with the bot-auth helpers |
| Codex `factory_coordinator` | Publishing, handoffs and release |
| Codex `factory_reviewer` | The only official reviewer; read-only |
| Codex `factory_reconciler` | Read-only record diagnosis |
| Codex `factory_task_checker` | Read-only: is this task ready to build unattended? |

Copyable prompts are in [PROMPTS.md](../start/PROMPTS.md).
