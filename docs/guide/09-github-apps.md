# 9. GitHub Apps: set up the factory's bots

The factory acts on GitHub through three GitHub Apps. Each App has one job, its own key, and only the permissions that job needs.

| App | Job | Permissions | Where its key lives |
|---|---|---|---|
| **reviewer** (`factory-reviewer-<owner>`) | Posts the evidence record on a pull request. Codex uses it. | Contents read · Checks read · Issues write · Pull requests write | Your computer (`.secrets\reviewer`), or your user folder |
| **decision** (`factory-decision-<owner>`) | Publishes the `factory/decision` check from the owner-controlled workflow | Checks write · Contents, Pull requests and Issues read | GitHub Actions secret in the `factory-decision` environment only |
| **developer** (`factory-developer-<owner>`) | Pushes branches and opens draft PRs for Claude's work | Contents write · Pull requests write | Your computer (`.secrets\developer`), or your user folder |

> [!NOTE]
> The reviewer's pull requests write is the owner's decision. It lets the reviewer post its evidence comment. It also allows approval reviews, so the factory never relies on one: the merge decision comes from the decision check. The decision App stays read-only on pull requests.

## What you do, and what the factory does

You do three things in GitHub, each once per App:

1. **Click "Create GitHub App"** on a page that the helper opens for you.
2. **Install the App** on this repository only.
3. **Confirm** back in the terminal.

The helper does the rest. It receives the App ID and key from GitHub on your own computer, stores them where you chose, and never prints a key. You never download or move a `.pem` file by hand.

## How the setup flows

<p align="center">

![The GitHub Apps setup flow: prepare, connect, verify](../../diagrams/14-github-apps-setup.svg)

</p>

Orange steps need you in GitHub or in the terminal. Blue steps are the factory's own commands. Teal is checking, and green is done.

## Before you start

- GitHub CLI (`gh`) signed in as the owner, and PowerShell 7.2 or later.
- Run everything from the repository root in a PowerShell window.
- Check where things stand first:

```text
/factory setup status
```

The status table has one row per item, with the next step and the page to open. It changes nothing. Re-run it after each step.

## Step 1: Choose where each key lives

Ask yourself one question per App. The helper asks it too, and never picks for you.

| Choice | Where the key goes | Use it when |
|---|---|---|
| **Repo** | `.secrets\<role>\` in this worktree. Git ignores it. | You work in one worktree, and the key should stay with it |
| **User** | `%USERPROFILE%\.factory\bot-keys\<role>\`. Shared by all worktrees. | You use several worktrees, or you want the key to survive a deleted one |
| **Actions** | The `factory-decision` environment as a secret. No local copy. | The decision App only. This is the recommended choice for it. |

## Step 2: Create each App

From the repository root:

```powershell
.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset reviewer  -Owner iDorgham -KeyLocation Repo
.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset developer -Owner iDorgham -KeyLocation User
.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset decision  -Owner iDorgham -KeyLocation Actions -Repo iDorgham/Software-Factory
```

Or ask the setup agent to do it one App at a time:

```text
/factory setup apps
Repo: iDorgham/Software-Factory. Owner: iDorgham.
```

What happens:

1. The helper starts a page on `http://localhost:8765/start` and opens it in your browser.
2. The page submits the App's name and permissions to GitHub. Check the name matches the pattern `factory-<role>-<owner>`.
3. Click **Create GitHub App**.
4. GitHub returns to the helper, which stores the App ID, slug and client ID in `.secrets\<role>\<role>-app.json`, and stores the key where you chose.

GitHub's confirmation expires after one hour. If the browser does not open, use the link the helper prints.

## Step 3: Install each App on this repository

The helper prints the install link, which looks like this:

```text
https://github.com/apps/factory-reviewer-idorgham/installations/new
```

Choose **Only select repositories**, pick this repository, and click **Install**. Choosing all repositories gives each App more reach than the factory needs, so do not do it.

## Step 4: Confirm the installation

```powershell
.\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -RecordApp -Role reviewer -Owner iDorgham -AppId <App ID> -AppSlug factory-reviewer-idorgham -Repo Software-Factory
```

The record step checks that the stored key belongs to that App, and that the App is installed on the repository. It stores the installation ID, and it writes no secret. If it says "Not installed", finish step 3 and run it again.

The status table then shows the App as **installed on Software-Factory**.

## Step 5: Set the decision App's secrets

**Skip this step if you created the decision App with `-KeyLocation Actions`.** The helper already stored the client ID and key, and deleted the local copy. Use this step only for an existing decision App whose key you hold locally. Check first, then store:

```powershell
.\.agents\skills\factory-bot-auth\scripts\Set-FactoryDecisionSecrets.ps1 -Repo iDorgham/Software-Factory -ClientId <client ID> -KeyPath <key file> -WhatIf
.\.agents\skills\factory-bot-auth\scripts\Set-FactoryDecisionSecrets.ps1 -Repo iDorgham/Software-Factory -ClientId <client ID> -KeyPath <key file>
```

The first command only shows what would change. The second writes the client ID as a variable and the key as a secret. The script never prints the key. If the `factory-decision` environment already exists, it must allow only the default branch, or the script stops before uploading anything. Delete the local key file after the upload.

## Step 6: Prepare the login scripts

The reviewer and developer log in with a short script. The helper writes it, filled in with the App ID, the installation ID (read from GitHub with the key), the scopes and the key path:

```powershell
.\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Scaffold -Role reviewer -Owner iDorgham -Repo Software-Factory -KeyLocation Repo -PermissionsJson '{"contents":"read","checks":"read","issues":"write","pull_requests":"write"}'
```

The script refuses to overwrite an existing login file, and it refuses to run with a placeholder left in it.

**Logging in is a separate step, and the factory does it only when you ask.** To log in for one session, dot-source the script, so the token stays in that window:

```powershell
. .\.secrets\reviewer\reviewer-auth.ps1
```

A token lasts about an hour. The session keeps it in `GH_TOKEN` and nothing writes it to disk. Do not use `pwsh -File`, because the token would disappear when that child process exits.

## Keys you already have

If you already created an App in GitHub's settings, or you have a key from earlier, the flow is the same, from the key onward:

1. Open the App's settings page, which the helper prints: `https://github.com/settings/apps/<slug>`. The App ID is under **About**.
2. Under **Private keys**, click **Generate a private key**. GitHub creates keys only on that page.
3. Move the downloaded key into place. The helper checks it is a real PEM key, removes inherited file access, and never overwrites an existing key:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -ImportKeyFrom "$HOME\Downloads\<file>.pem" -Role reviewer -KeyLocation Repo
   ```

4. Record the App, as in Step 4.

## Check the setup at any time

| Command | What it does | Changes anything? |
|---|---|---|
| `/factory setup status` | The status table, with the next step for each open item | No |
| `.\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1 -Repo iDorgham/Software-Factory -Json` | The same rows, one JSON object each. Other skills read this. | No |
| `.\.agents\skills\factory-bot-auth\scripts\Test-FactoryBotAuth.ps1` | The offline test suite. It uses a temporary folder. | No |
| `/factory setup verify` | The tests, the kit check, the decision tests and the final status | No |

## Troubleshooting

The scripts name the step that failed and give no HTTP detail on purpose.

| Message | Likely cause | What to do |
|---|---|---|
| "Could not listen on localhost port" | Another program uses port 8765 | Close it, or pass `-Port` |
| "Timed out waiting for GitHub" | The page was not submitted in time | Run the command again |
| "GitHub did not complete the App creation" | The one-hour link expired | Run the command again. Nothing was stored. |
| "No key is stored for role" | You are recording an App before its key is in place | Import the key first (`-ImportKeyFrom`), then record |
| "The key may belong to another App" | The App ID and the key do not match | Re-check the App ID on its settings page |
| "Not installed on ..." | The App is not installed on this repository | Finish Step 3, then record again |
| "...while verifying the installation" (login) | Wrong installation ID, or the installation is suspended | Re-run the scaffold, which reads the installation from the key |
| "...while requesting the installation token" (login) | The script asks for more than the App grants | Lower `PermissionsJson`, or the owner grants the permission in the App settings |
| `GH_TOKEN` is empty after login | The script ran in a child process | Dot-source it: `. .\.secrets\...` |
| The status says "install not confirmed" | Recording was not run with `-Repo` | Run the record step with `-Repo` |

## Security rules

- **Keys are secrets.** They stay in the place you chose. The factory never prints, pastes or commits them, and `.secrets/` is ignored by git.
- **Check before every commit:** `git status --short` must not show `.secrets/`, and `git check-ignore -v <path>` confirms a key path is ignored.
- **Tokens are short-lived.** Log in only when a task needs it. Never write a token to a file.
- **Least privilege.** Each App is installed on this repository only. Give an App write permission only for a task that needs it, and revert it afterwards.
- **Rotate and revoke.** To rotate, generate a new key on the App's page, import it, then delete the old key in GitHub and on disk. To retire an App, uninstall it from the repository and delete its key.
- **Claude does not post reviews.** The reviewer App is for Codex. Claude sets Apps up, and logs in only when asked.

## Where to read more

- The agent's own reference, with every case in detail: [factory-bot-auth](../../.agents/skills/factory-bot-auth/SKILL.md).
- Who uses which identity, and why they are separate: [identities in the decision check](../automation/AUTOMATION.md#trust-boundary-and-identities).
- The gate that needs the decision App: [report-only gate, step 1](../automation/REPORT-ONLY-GATE.md#1-one-time-setup-in-the-target-repository).
