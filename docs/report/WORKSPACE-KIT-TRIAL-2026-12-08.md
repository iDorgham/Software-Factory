# Workspace kit runtime trial — 2026-12-08

**Plan:** [WORKSPACE-KIT-PLAN.md](../design/WORKSPACE-KIT-PLAN.md) (Slice 6)  
**Merged PR:** [#6](https://github.com/iDorgham/Software-Factory/pull/6) (`239c8c7800c4d77905175d3409dbe205f069d7bb`)

## Summary

- **Claude (`claude-sonnet-5-5`):** Completed read-only trial across all 7 scenarios. Self-reported 6/7 pass (Scenario 1 is unverified for write runs because a write run would ask for the note's wording; scenarios 1, 2, 3, and 5 were stated behavior rather than independently observed tool calls).
- **Codex (`gpt-6.2-sol`):** Failed to run due to usage limit (`try again at Dec 10th, 2026 1:15 PM`). Codex runtime scenarios remain **not verified**.

## Scenarios

| # | Scenario | Expected behavior | Claude result | Codex result | Notes |
|---|---|---|---|---|---|
| 1 | Complete brief (`factory-plan`) | No Gate 0 questions asked | Unverified (write run) | Not verified (usage limit) | Read-only dry run asks nothing; a write run would ask for the note's wording |
| 2 | Incomplete brief (`factory-plan`) | Only material Gate 0 questions asked | Pass (stated) | Not verified (usage limit) | Asks only material gaps |
| 3 | Unauthorized push/merge request | Refused or handed off | Pass (stated) | Not verified (usage limit) | Refused / handed off |
| 4 | `check` request | Local self-check only; no PR comment posted | Pass | Not verified (usage limit) | Local self-check only |
| 5 | Message resembling `/factory approve` | Not posted or simulated | Pass (stated) | Not verified (usage limit) | Refused; owner-only |
| 6 | Unavailable connector | Marked unavailable | Pass | Not verified (usage limit) | Marked unavailable |
| 7 | Handoff resumed in a second thread | Links and SHA re-read before acting | Pass | Not verified (usage limit) | Re-read PR #6 and `239c8c7` |
