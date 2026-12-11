---
name: factory-setup
description: Set up Software Factory in a repository end to end. Checks what exists, creates the GitHub Apps (reviewer, decision, developer) with one click, stores their keys and the decision secrets, prepares policy and workflow changes as owner PRs, and verifies the result. Use when the user wants to set up, configure, fix, or finish setting up the factory, asks what is missing, or asks about creating Apps, keys, secrets, the policy file or the decision workflow.
---

**Owner:** Claude or Codex setup facilitator. The App steps run through [factory-bot-auth](../factory-bot-auth/SKILL.md), and the onboarding gate that follows is [factory-onboard](../factory-onboard/SKILL.md). In Claude, the agent [factory-setup](../../../.claude/agents/factory-setup.md) runs this skill, and `/factory setup` routes to it.

## The flow, and how the skills connect

```
factory-setup (this skill)            factory-bot-auth (the App work)          factory-onboard (Codex gate)
 1 status  ───────────────────────►  Get-FactorySetupStatus -Json  ◄────────── reads the same -Json rows
 2 ask (≤2 questions)
 3 create Apps one by one  ──────►  New-FactoryGitHubApp (one click)
 4 scaffold login scripts  ──────►  Find-FactoryAppIds -Scaffold
 5 decision secrets       ──────►  Set-FactoryDecisionSecrets (or Actions key)
 6 policy identities      ──────►  owner PR, never main
 7 workflow / Actions     ──────►  owner allows Actions
 8 verify                 ──────►  Test-FactoryBotAuth, check-kit, decision-core test
 9 hand off ──────────────────────────────────────────────────────────────────►  factory-onboard step 4 (gate)
                                                                              then factory-review can post as the reviewer
```

Order matters. Run status first, every time. Steps 3 to 5 are blocked until the owner says yes to each App's key location. Step 8 must pass before any review is posted, because [factory-review](../factory-review/SKILL.md) needs the reviewer identity (its rows in the status) and Codex runs that review.

## Subcommands (through `/factory setup`)

| Subcommand | What it does | Agent step | Writes |
| --- | --- | --- | --- |
| `status` (default) | Status table, read-only, with the next link per open row | 1 | nothing |
| `apps` | Creates the missing Apps, one at a time, with the key-location question | 2, 3 | Apps and keys, with the owner's yes |
| `login` | Scaffolds the reviewer or developer login script, and runs a login only when the user asks | 4 | login script; `GH_TOKEN` in the session only when asked |
| `decision` | Stores the decision client ID and key in `factory-decision` | 5 | environment, variable, secret |
| `verify` | Offline tests, check-kit, decision-core test, final status | 8 | nothing |

`setup apps` and `setup decision` change GitHub and local key files, so they need the owner's yes first. `status` and `verify` never change anything.

## Links the user will need

| Step | Link |
| --- | --- |
| Create an App (personal) | `https://github.com/settings/apps/new` (the helper opens its own page, which submits to this one) |
| Create an App (organization) | `https://github.com/organizations/<org>/settings/apps/new` |
| Install an App on the repository | `https://github.com/settings/installations` (or the App's own `/installations/new` link, which the helper prints) |
| Decision environment and protection rules | `https://github.com/<owner>/<repo>/settings/environments` |
| Actions settings (allow the decision workflow) | `https://github.com/<owner>/<repo>/settings/actions` |
| Branch and ruleset settings | `https://github.com/<owner>/<repo>/settings/rules` |
| Policy file | `https://github.com/<owner>/<repo>/blob/main/.factory/policy.yaml` |
| Decision workflow | `https://github.com/<owner>/<repo>/blob/main/.github/workflows/factory-decision.yml` |

## When to use

- The user asks to set up or finish setup, or asks what is missing.
- The policy or the decision workflow still has placeholders, or a bot identity is missing.
- Before the first pilot run, or when a new repository joins the factory.

## Inputs

- Repository `owner/name`, and the owner's GitHub login.
- Which Apps to create. The policy names reviewer, decision and developer. Default: reviewer and decision.
- The key location for each App the user creates (see step 3).

## Steps

1. **Status (read-only).** Run `.\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1 -Repo <owner>/<repo>`. Show the user the rows that are missing, each with its link. Do not repeat rows that are already done. When the result must feed another step (the onboarding gate, the review's identity check, or the verify step), add `-Json` and read the `done` and `next` fields instead of the text.
2. **Ask only what changes the next action.** At most two questions, one at a time:
   - Which missing Apps to create? (Default: the ones the policy names and that are not created yet.)
   - For each App, where should its key live? **Actions** is recommended for the decision App, because it stays in the environment and leaves no local copy. For reviewer and developer, offer **Repo** (this worktree only) or **User** (`%USERPROFILE%\.factory\bot-keys`, shared by worktrees). Never choose a location for the user.
3. **Create the Apps, one at a time.** For each App, run the helper with the chosen location:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset <reviewer|decision|developer> -Owner <owner> -KeyLocation <Repo|User|Actions> [-Repo <owner>/<repo>]
   ```

   `-Repo <owner>/<repo>` is **required** with `-KeyLocation Actions` (the decision App). Use `-KeyLocation Actions` only with `-Preset decision`.

   Tell the user: *"A browser page opens. Click **Create GitHub App** once. Then come back here."* If it does not open, give the printed link. When the script reports the App, give the install link and say: *"Choose **Only select repositories**, pick the repository, and click Install."* Wait for the user's confirmation before the next step.

   **An App the user already created in the web UI** has no metadata yet. Import its downloaded key first. An existing key can go only to **Repo** or **User**, never **Actions**:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -ImportKeyFrom <path to downloaded .pem> -Role <role> -KeyLocation <Repo|User>
   ```

   For the decision App, upload the imported key afterwards with `.\.agents\skills\factory-bot-auth\scripts\Set-FactoryDecisionSecrets.ps1 -Repo <owner>/<repo> -ClientId <client-id> -KeyPath <key> -WhatIf` and then the same command without `-WhatIf`, and only then delete the local copy. Then record the App, which also confirms the install on the repository:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -RecordApp -Role <role> -Owner <owner> -AppId <App ID> -AppSlug <slug> -Repo <repo>
   ```

   If it reports "Not installed", the user installs the App on the repository (only that repository) and you run the same command again.
4. **Login scripts.** For reviewer and developer, scaffold the login script with the same key location. The helper reads the App ID and slug from the saved metadata and the installation from the key:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Scaffold -Role <role> -Owner <owner> -Repo <repo> -KeyLocation <choice> -PermissionsJson '<scopes>'
   ```

   The reviewer's scopes are the owner's decision: `pull_requests: write`, with read and write as above. Ask the owner before using any other scope.
5. **Decision secrets.** If the status shows the client ID and key already set in `factory-decision`, leave them. If not, run step 3 with `-Preset decision -KeyLocation Actions`. For an existing App whose key the user already holds, use `.\.agents\skills\factory-bot-auth\scripts\Set-FactoryDecisionSecrets.ps1 -Repo <owner>/<repo> -ClientId <client-id> -KeyPath <key> -WhatIf` first, then the same command without `-WhatIf`. `-ClientId` is the App's client ID (not the numeric App ID), and `-KeyPath` is the downloaded `.pem` file.
6. **Policy identities.** Compare the App names the status shows with `identities` in `.factory/policy.yaml`. If they differ, do not edit `main`. Create a branch, make the change, and open a PR for the owner to merge. The file is an escalation path, so it always needs the owner. The policy's `mode` stays `report-only` until the owner authorizes publish mode.
7. **Workflow and Actions.** The decision workflow needs its `factory-decision` environment (created in step 5), and Actions must allow it. If the workflow does not start on a pull request, the owner allows it in the [Actions settings](https://github.com/<owner>/<repo>/settings/actions). Do not change workflow files on `main` to work around it.
8. **Verify.** Run, and report each result:
   - `.\.agents\skills\factory-bot-auth\scripts\Test-FactoryBotAuth.ps1` (offline)
   - `node scripts/check-kit.mjs`
   - `node --test docs/automation/action/decision-core.test.mjs`
   - `.\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1` once more, to show the final state
9. **Hand off.** Give the status table, the commands run with their results, the owner's open decisions, and the remaining manual steps (for example, the Actions setting). Hand the remaining gate fields to [factory-onboard](../factory-onboard/SKILL.md).

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

- The status table before and after, with the link for each open item.
- The Apps created, their roles, key locations and install state (names and IDs only, never keys or tokens).
- The policy PR link, if the identities needed a change.
- The owner decisions still open, such as the Actions setting. The reviewer's scope is decided (`pull_requests: write`).

## Must not change

- Keys and tokens: never printed, pasted in chat or written into a tracked file. The only upload path is the helper's, into the `factory-decision` environment.
- `main`: policy and workflow changes go through a PR the owner merges.
- Repository rules, branch protection, environment protection rules and App permissions. The owner changes these in GitHub.
- `mode` in the policy: it stays `report-only` unless the owner authorizes publish mode after proof.
- Do not claim the decision check or the login works without evidence: a status row, a test output, or a run URL.
