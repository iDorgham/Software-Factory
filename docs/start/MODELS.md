# Choose models for the factory

Recommended models for each factory role, checked against the OpenAI and Anthropic guidance on 2026-12-15. Model names, effort options and retirements change. Re-check the sources before a pilot, and treat these picks as starting points.

Sources: [OpenAI: models in ChatGPT and Codex](https://learn.chatgpt.com/docs/models?surface=app); [Anthropic: model overview](https://platform.claude.com/docs/en/models/overview#all-models) and [effort guide](https://platform.claude.com/docs/en/build-with-claude/effort).

## Pick by role and risk

These picks are for sessions you start by hand. The background loop, once built, takes its models from the table in [its spec](../design/BACKGROUND-LOOP-SPEC.md#which-model-does-what), which is authoritative for unattended runs.

1. Start from the command in the table below.
2. Read the task's `risk` in its front matter ([task file format](../../.agents/skills/factory-plan/SKILL.md#task-file-format)). Low risk takes the lighter pick. Medium or high risk, or any change on the policy's escalation list ([POLICY.md](../automation/POLICY.md)), takes the stronger pick.
3. Planning always uses the stronger pick, because the plan sets each task's risk.
4. Do not trade down planning, permission, security or review work to save tokens. Tune effort first. Anthropic's guide says tuning effort is often a better lever than switching models.
5. Start a new thread when you change models. Anthropic's Fable 5.2 guide warns that moving a conversation between models can change behavior.

## Role picks

| Command | Role | Recommended model | Effort | Move up or down when |
|---|---|---|---|---|
| `/factory plan` | factory-planner | Claude Opus 5.5 | Medium; High for escalation-list outcomes | Fable 5.2 for a long-horizon or high-risk outcome |
| `/factory build` | factory-developer | Sonnet 5.5 for low risk; Opus 5.5 for medium or high risk | High for Sonnet; Medium for Opus, High for high risk | Fable 5.2 for multi-hour, high-risk work |
| `/factory check` | this thread, factory-verify | Claude Haiku 5.5 | Medium | Sonnet 5.5 when failures need diagnosis |
| `/factory status`, `/factory help` | this thread | Claude Haiku 5.5 | Medium | |
| `/factory setup` | factory-setup | Claude Sonnet 5.5 | High | Opus 5.5 when policy or workflow files change |
| `$factory-coordinate`, `$factory-publish` | factory_coordinator | GPT-6.2 Sol | Medium | GPT-6.3 Astra when tasks are medium or high risk |
| Readiness check before unattended build | factory_task_checker | GPT-6.2 Sol | Medium | GPT-6.3 Astra for medium or high-risk tasks |
| `$factory-review` | factory_reviewer | GPT-6.3 Astra | High; Extra High where offered for high risk | Never trade down. On Plus, Astra offers Light and Medium only, so use Medium |
| `$factory-ship` | factory_coordinator | GPT-6.2 Sol | Medium | GPT-6.1 Terra when the release check depends on screenshots |
| `$factory-onboard` | factory_coordinator | GPT-6.3 Astra | Medium | Keep Astra; onboarding sets permissions and the gate |
| `$factory-reconcile` | factory_reconciler | GPT-6.2 Sol | Medium | GPT-6 Luna when the IDs are known and the job only matches records |

The owner's decision on a PR uses no model.

## Claude models

| Model | Use it for | Vendor notes |
|---|---|---|
| Claude Fable 5.2 | The hardest reasoning and agent sessions that run for hours | Open to all customers. Always-on adaptive thinking. Read its breaking-changes notes before switching a conversation. Claude Mythos 5.2 has the same capability only for verified organizations. |
| Claude Opus 5.5 | Complex agentic coding, large refactors, planning and review of complex work | The vendor's default starting point for most workloads. Default effort is medium. |
| Claude Sonnet 5.5 | Well-scoped coding, bug fixes, data analysis | Balances speed and capability. Default effort is high. |
| Claude Haiku 5.5 | Read-only tracing, high-volume work, subagent tasks | Lowest latency and price. Default effort is medium. |

Anthropic's effort guide sets the starting point: Fable 5.2, Opus 5 and Sonnet 5.5 start at high, and Opus 5.5 and Haiku 5.5 start at medium.

## Codex models

| Model | Use it for | Notes |
|---|---|---|
| GPT-6.3 Astra | The hardest end-to-end work, with sustained reasoning across code, apps and research | Default context in Codex is 272,000 tokens. Persistent mode suits multi-stage work. On Plus, Light and Medium only. |
| GPT-6.2 Sol | Everyday coding, drafting, and turning several sources into a plan | Default context in Codex is 500,000 tokens. |
| GPT-6.1 Terra | Clear writing, reading images and screens, computer use | Fast and efficient. |
| GPT-6 Luna | Focused, repeatable, high-volume tasks: extraction, classification, structured summaries | Supports Max, not Ultra. The vendor suggests starting at High. |

Effort labels in the Codex app: Light (Low in the CLI config) for a quick first pass; Medium for planning; High and Extra High for multi-step, multi-source or tradeoff work; Max for the hardest single problem; Ultra for work that splits into parts handled by subagents. Most factory tasks need neither Max nor Ultra.

To pick the model for one session, start Codex like this in PowerShell, using the name your Codex shows:

```powershell
codex -m gpt-6.3-astra -c model_reasoning_effort=high
```

Set the default model in `config.toml`. The desktop app, CLI and IDE extension share that file, so choose a model that every client you use can run. For a large review, raise `model_context_window` for Astra or Sol, up to 872,000 tokens.

**Retirements to check (as of 2026-12-15):**

- GPT-5.6 Sol and Terra leave the picker for most users. Codex switches affected threads to GPT-6.2 Sol and GPT-6.1 Terra starting 23 December 2026.
- GPT-5.5 retired from Codex with ChatGPT sign-in on 14 October 2026. Use GPT-6.2 Sol on Plus, Pro, Business, Enterprise and Edu, or GPT-6 Luna on Free and Go.
- GPT-5.4, GPT-5.4-mini and GPT-5.3-Codex-Spark have retired. GPT-5.2 and GPT-5.3-Codex are deprecated.

The vendor page uses both `gpt-6-sol` and `gpt-6.2-sol`. Use the identifier your client shows.

## Model settings in this kit

- Claude agents: `factory-planner.md` is pinned to `model: opus`. The other agents inherit the session model, so choose it when you start the session. `factory-next-step.md` runs on `haiku`. The aliases follow the latest model in each family, so re-check them when Anthropic releases a new one.
- Codex agents: the files in `.codex/agents/` set no model, so the app or CLI default applies. Add a `model` entry to pin one.
