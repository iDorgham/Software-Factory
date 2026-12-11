---
name: factory-bot-auth
description: Authenticate and configure GitHub App bots for the Software Factory, using a local private key kept out of git. Use whenever the user mentions a bot token, a GitHub App key or .pem, reviewer bot authentication, GH_TOKEN for a bot, moving or ignoring a key file, adding another bot in this project or another, which identity a bot should have, how Software Factory specs, task files, evidence comments or the factory/decision check fit together, or how to keep bot credentials secure.
---

# Factory bot authentication

Use this skill to set up or run a GitHub App bot login for the Software Factory kit, to add more bots later, and to explain how the factory's specs, task files and bot identities fit together. It is shared guidance: Claude follows it from `.claude/skills/factory-bot-auth/`, and Codex can read it from here.

For the factory background (the stages from spec to merge, task file format, eligibility rules E1 to E9, identities and their limits, and current status), read [reference/factory-bots-and-specs.md](reference/factory-bots-and-specs.md) before answering a question about specs, tasks, bots or the decision check. The sections below cover keys and login scripts.

## When to use

- The user asks to authenticate a bot, load a bot token, or prepare a reviewer login.
- The user moves, renames or ignores a GitHub App key or a bot login script.
- The user wants another GitHub App bot set up in this project or another one.

## Inputs

- Bot slug, App ID, installation ID, owner and repository name.
- Path to the bot's private-key file inside `.secrets/bot-auth/<bot-slug>/`.
- Permissions the task needs. Default is read-only.

## Outputs

- `GH_TOKEN` set in the current PowerShell session, valid for about an hour.
- One line with the bot slug, repository and expiry time. The token itself is never printed.

## Must not change

- The GitHub App's installed permissions, its installations, or any repository setting.
- Tracked files containing key material. Keys and the `.secrets/` folder stay out of git.
- Any review, comment, approval or merge. Those belong to Codex under `CLAUDE.md`.

## Roles (read first)

- **Codex owns review, publishing and approval.** The reviewer bot exists for that role. Claude prepares and runs authentication when the user asks, but does not use a bot token to post reviews, comments, evidence records, approvals or merges. `CLAUDE.md` forbids those actions for Claude.
- **Each role has its own identity.** Developer (Claude), reviewer (Codex, this App), decision publisher (owner-installed App, key only in the Action's secrets), and owner (the human login, never used by an agent). Sharing one identity between roles breaks the decision check's rule E9. The table is in the reference file.
- **Reviewer scope is read plus issues write.** Policy excludes `pull_requests: write` because it allows approvals. See the known mismatch under "Run the reviewer login".
- **Claude never opens the key.** Scripts read the key file. Do not `cat`, `Get-Content`, print or paste a `.pem` into chat, a commit, a log or a PR.
- **The token is a secret too.** Never echo it, write it to a file, or put it in a command line argument.

## Where things live

| Item | Location | Git status |
| --- | --- | --- |
| Reviewer private key | `.secrets/reviewer/reviewer-auth-key.pem` | ignored (whole `/.secrets/` folder) |
| Reviewer script | `.secrets/reviewer/reviewer-auth.ps1` (finds the key next to itself) | ignored |
| Generic script | `scripts/Get-FactoryBotToken.ps1` (this folder, no secrets) | tracked |
| Per-bot wrapper template | `templates/bot-auth-wrapper.ps1` (this folder, placeholders only) | tracked |
| Factory background | `reference/factory-bots-and-specs.md` (this folder) | tracked |
| Target repo policy | `.factory/policy.yaml` on the base branch, with the identities and escalation list | tracked in that repo |

### Naming rules

Every bot uses one short role name, lowercase with hyphens. The role name drives all three names:

| Item | Rule | Reviewer example |
| --- | --- | --- |
| Folder | `.secrets/<role>/` | `.secrets/reviewer/` |
| Key file | `<role>-auth-key.pem` (renamed from the downloaded file) | `reviewer-auth-key.pem` |
| Login script | `<role>-auth.ps1` | `reviewer-auth.ps1` |
| App slug | the App's slug without `[bot]`, stored inside the script | `factory-reviewer-idorgham` |

Keep the key and script in the same folder. The `/.secrets/` ignore rule covers every role folder, so new folders need no `.gitignore` change.

Each worktree has its own `.secrets/` folder. A key copied into a project worktree is a second copy of the secret, and it disappears with that worktree. See the security section.

## Run the reviewer login

In a dedicated PowerShell 7.2+ window at the repository root:

```powershell
. .\.secrets\reviewer\reviewer-auth.ps1
```

Use dot-sourcing (`. `). A plain `pwsh -File` runs in a child process, and `GH_TOKEN` disappears when it exits. The script verifies the App identity, the installation, and that the token covers only `iDorgham/Software-Factory`. It prints the expiry and no token. It posts nothing.

Only run it when the user asks for it. Tokens expire in about an hour.

> **Known mismatch (open, fix before live reviews):** `reviewer-auth.ps1` currently requests `pull_requests = 'write'`. Policy gives the reviewer `issues: write` and read on everything else, because PR write allows approvals. A PR comment is an issue comment, so posting the evidence record needs only issues write. Change that line to `pull_requests = 'read'`, and ask the owner to lower the App's installed permissions to match. Do this before the reviewer posts anything live.

## Add another bot

1. Create or choose the GitHub App. Install it on the single repository it needs.
2. Give it the fewest permissions the job needs. Read-only is the default.
3. Note the App ID, installation ID, App slug, owner and repository. These are identifiers, not secrets. The installation ID is in the URL of the App's installation page on GitHub.
4. Choose the role name, for example `docs`. Then decide what the bot is for. If it acts as a new identity in the factory (not the developer, reviewer, or decision publisher that already exist), add it to `identities` in `.factory/policy.yaml`. That file is an escalation path, so the owner merges the change. Walk through the checklist at the end of the reference file.
5. Create the folder and copy the template (run at the repository root):

```powershell
New-Item -ItemType Directory -Path .secrets\docs -Force | Out-Null
Copy-Item .agents\skills\factory-bot-auth\templates\bot-auth-wrapper.ps1 .secrets\docs\docs-auth.ps1
```

6. Move the downloaded key into the folder and rename it to `<role>-auth-key.pem`:

```powershell
Move-Item -LiteralPath "$HOME\Downloads\<downloaded-file>.pem" -Destination .secrets\docs\docs-auth-key.pem
```

7. Open `.secrets\docs\docs-auth.ps1` and replace every `__PLACEHOLDER__` with its value. Leave `KeyPath` as it is, since it already points to the key beside the script.
8. Confirm the key is ignored and not staged:

```powershell
git check-ignore -v .secrets\docs\docs-auth-key.pem
git status --short
```

Only the two skill folders and kit files should appear. Nothing under `.secrets` should.

9. Log in when needed, in the same window:

```powershell
. .\.secrets\docs\docs-auth.ps1
```

To grant write scopes for one task, add `PermissionsJson` to the wrapper's table, for example `'{"contents":"read","pull_requests":"write"}'`. Remove it afterward. The default is read-only.

The reviewer's script (`.secrets\reviewer\reviewer-auth.ps1`) is a standalone version of the same logic, with its values filled in. It is the reference if a wrapper ever fails.

## Rules for the agent

- Check `git status` before any commit. The `.secrets/` folder must not appear. If it does, stop and tell the user.
- Confirm with `git check-ignore -v <path>` after moving any key or script.
- Never write `GH_TOKEN`, the token response, or the JWT to a file, transcript or PR.
- Keep the key out of Claude's context. Report only paths, exit status and the expiry line.
- When a key is retired, ask the user to revoke it in the App settings and delete the local file. Do not keep old keys.

## Security ideas (ranked by value)

1. **Move the key out of the repository.** Put it in `%USERPROFILE%\.factory\bot-keys\`. Worktrees under `D:\worktrees\` then share one copy, and a deleted worktree cannot take the key with it. The scripts accept `-KeyPath`, so only the path changes.
2. **Encrypt the key at rest.** Use Windows DPAPI through `Microsoft.PowerShell.SecretManagement` with the SecretStore vault, or Windows Credential Manager. A stolen file is then useless without the user's login.
3. **Restrict file permissions.** Remove inherited access and grant only the current user, for example `icacls <file> /inheritance:r /grant:r "$env:USERNAME:(R)"`.
4. **Keep tokens short-lived and session-only.** They already expire in about an hour. Never persist `GH_TOKEN`. Clear it when the window closes.
5. **Least privilege per task.** Scope each App to one repository, default to read, and add write only for a named task. The policy gives the reviewer issues write only. Its script still asks for pull requests write, which the policy excludes, so narrow it (see the known mismatch above).
6. **Add secret scanning before commit.** Install `gitleaks` as a pre-commit hook, and turn on GitHub secret scanning and push protection for the repository.
7. **Use branch protection.** Require a human approval before merge, so a bot cannot merge its own review.
8. **Rotate keys on a schedule.** A GitHub App can hold more than one key. Add the new key, switch the script, delete the old one. Keep a calendar reminder and record the key's creation date in the bot's notes, since the file name no longer carries it.
9. **Audit App activity.** Check the App's audit log in GitHub monthly for unexpected installs or token use.
10. **Long term, drop local keys.** Mint tokens in GitHub Actions with OIDC or a self-hosted runner, so no long-lived key sits on a laptop.

## Verify before reporting done

- `git check-ignore -v` lists every secret file.
- `git status --short` does not show `.secrets/`.
- The script parses without running: `[System.Management.Automation.Language.Parser]::ParseFile(...)` returns zero errors.
- Report the exact commands and results. Say when a live login was not tested.
