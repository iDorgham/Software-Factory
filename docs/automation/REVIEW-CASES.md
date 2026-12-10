# When the factory needs you

This file decides when a pull request waits for you. A ticked case waits. An unticked case is fully automatic. Change a tick, merge the change, and the factory follows it.

**Status:** Proposed. Nothing reads this file until [SF-012](../pilot/tasks/SF-012-green-merge-decision.md) is built. Each case ID has a machine rule in SF-012, step 3; the descriptions here are for people.

Editing this file is itself case HR-02, so an agent cannot untick a case for itself. If the file is missing or unreadable, everything waits for you.

## Waits for you now

| On | ID | Case | Why it is on | What would let you turn it off |
|---|---|---|---|---|
| [x] | HR-01 | Changes CI or workflows (`.github/**`) | A bad edit can switch every check off | A second reviewer that only checks workflow changes |
| [x] | HR-02 | Changes the merge rules (`.factory/**`, `docs/automation/**`, `scripts/check-kit.mjs`) | The factory would be editing its own limits | Keep this one |
| [x] | HR-03 | Changes agent instructions (`.agents/**`, `.claude/**`, `.codex/**`, `AGENTS.md`, `CLAUDE.md`) | Same reason | Tests that prove each skill still respects its limits |
| [x] | HR-04 | Deletes or skips a test, or lowers a coverage threshold | The easiest way to fake green | A reviewer rule that demands a replacement test |
| [x] | HR-05 | Adds or edits a task file | An agent would be choosing its own work | Trusting the planner to add tasks within an approved spec |
| [x] | HR-06 | The task has a `manual_test` field | Looks and feel cannot be checked by CI yet | Keep ticked until [SF-021](../pilot/tasks/SF-021-browser-tests.md) covers every `manual_test` step, then untick |
| [x] | HR-07 | The reviewer says a criterion needs judgment | The reviewer could not prove it either way | Clearer acceptance criteria |
| [x] | HR-08 | A comment from an account not in `trusted_commenters` | The repository is public | Add the account to the trusted list |
| [x] | HR-09 | The change touches client or production data | Data access is the owner's call under POLICY.md | Keep this one |

## Automatic now

Tick any of these if you want to see them first.

| On | ID | Case |
|---|---|---|
| [ ] | HR-20 | Login, sessions or permissions |
| [ ] | HR-21 | Payments or billing |
| [ ] | HR-22 | Database schema or data migration |
| [ ] | HR-23 | Secrets or environment configuration |
| [ ] | HR-24 | New or upgraded dependency |
| [ ] | HR-25 | Large change (more than 400 lines) |
| [ ] | HR-26 | Task marked high risk |

## Always stops

These cannot be ticked off, because the factory has no way to continue. Reaching 100% automation means making them rare.

| ID | Case | You do |
|---|---|---|
| ST-01 | The same failure survived three fix attempts | Look at the evidence, give a hint or change the task |
| ST-02 | Five review rounds on one PR | Settle the disagreement |
| ST-03 | `main` is broken after a merge | Approve the revert, or fix it |
| ST-04 | A key, permission or account is missing | Create it |
| ST-05 | A product question the spec does not answer | Decide it |

## How you answer

The notification and the dashboard give you the PR link and what to check. When you are satisfied, comment on the PR with the full 40-character head SHA:

```text
/factory approve <40-character head SHA> <reason>
/factory reject <40-character head SHA> <reason>
```
