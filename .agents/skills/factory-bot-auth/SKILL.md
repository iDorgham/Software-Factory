---
name: factory-bot-auth
description: Set up and run GitHub App bot logins for the Software Factory, with the private key kept out of git. Use whenever the user mentions a bot token, GitHub App key or .pem, GH_TOKEN for a bot, reviewer bot login, finding a GitHub App's ID, installation ID or key, moving or ignoring a key file, adding another bot in this project or another, which identity a bot should have, how factory specs, task files, evidence comments or the factory/decision check fit together, or keeping bot credentials secure.
---

# Factory bot authentication

Set up and run GitHub App bot logins for the Software Factory kit, add bots later, and explain how the factory's specs, task files and bot identities fit together. Claude follows this skill from `.claude/skills/factory-bot-auth/`; Codex can read it here.

## Start here

| The user wants to... | Go to |
| --- | --- |
| Log in as the reviewer bot | [Run the reviewer login](#run-the-reviewer-login) |
| Find an App's ID, installation ID or create its key | [Get the IDs and key from GitHub](#get-the-app-id-installation-id-and-key-from-github) |
| Add another bot, here or in another project | [Add another bot](#add-another-bot) |
| Fix a failed login or a key error | [Troubleshooting](#troubleshooting) |
| Understand specs, tasks, identities or the decision check | [reference/factory-bots-and-specs.md](reference/factory-bots-and-specs.md) |
| Harden the setup | [Security ideas](#security-ideas-ranked-by-value) |
| Check that the skill's scripts still work | [Verify before reporting done](#verify-before-reporting-done) |

## When to use

- The user asks to authenticate a bot, load a bot token, or prepare a reviewer login.
- The user needs an App's ID, installation ID or private key, or wants one created.
- The user moves, renames or ignores a GitHub App key or login script.
- The user wants another GitHub App bot set up in this project or another.

## Inputs

- Role name (lowercase, hyphens), for example `docs`.
- App slug (without `[bot]`), App ID, installation ID, owner and one repository name.
- The downloaded `.pem` file, or the key already in `.secrets/<role>/`.
- Permissions the task needs. Default is read-only.

## Outputs

- `GH_TOKEN` set in the current PowerShell session, valid for about an hour.
- One line with the bot slug, repository and expiry time. The token itself is never printed.
- For setup: the IDs found, the key's location, and the exact commands run with their results.

## Must not change

- The GitHub App's installed permissions, its installations, or any repository setting. Only the owner changes these.
- Tracked files containing key material. Keys and the `.secrets/` folder stay out of git.
- Any review, comment, approval or merge. Those belong to Codex under `CLAUDE.md`.

## Roles (read first)

- **Codex owns review, publishing and approval.** The reviewer bot exists for that role. Claude prepares and runs authentication when the user asks, but does not use a bot token to post reviews, comments, evidence records, approvals or merges. `CLAUDE.md` forbids those actions for Claude.
- **Each role has its own identity.** Developer (Claude), reviewer (Codex, this App), decision publisher (owner-installed App, key only in the Action's secrets), owner (the human login, never used by an agent). Sharing one identity between roles breaks rule E9 of the decision check. The full table is in the reference file.
- **Reviewer scope is read plus issues write.** Policy excludes `pull_requests: write` because it allows approvals.
- **Claude never opens the key.** Scripts read the key file. Do not `cat`, `Get-Content`, print or paste a `.pem` into chat, a commit, a log or a PR.
- **The token is a secret too.** Never echo it, write it to a file, or put it in a command line argument.

## Where things live

| Item | Location | Git status |
| --- | --- | --- |
| Bot private key, Repo choice | `.secrets/<role>/<role>-auth-key.pem` | ignored (whole `/.secrets/` folder) |
| Bot private key, User choice | `%USERPROFILE%\.factory\bot-keys\<role>\<role>-auth-key.pem` | outside the repository |
| Bot login script | `.secrets/<role>/<role>-auth.ps1` (reads its key from the chosen location) | ignored |
| Shared token logic | `scripts/Get-FactoryBotToken.ps1` | tracked, no secrets |
| Setup helper (IDs, key check, key import, login script) | `scripts/Find-FactoryAppIds.ps1` | tracked, read-only with GitHub |
| Offline tests | `scripts/Test-FactoryBotAuth.ps1` | tracked, writes only to a temporary folder |
| Per-bot wrapper template | `templates/bot-auth-wrapper.ps1` | tracked, placeholders only |
| Factory background | `reference/factory-bots-and-specs.md` | tracked |
| Policy identities and escalation list | `.factory/policy.yaml` on the base branch of each target repo | tracked there |

### Naming rules

One short role name drives every name:

| Item | Rule | Reviewer example |
| --- | --- | --- |
| Folder | `.secrets/<role>/` | `.secrets/reviewer/` |
| Key file | `<role>-auth-key.pem` | `reviewer-auth-key.pem` |
| Login script | `<role>-auth.ps1` | `reviewer-auth.ps1` |
| App slug | stored inside the script, without `[bot]` | `factory-reviewer-idorgham` |

The `/.secrets/` ignore rule covers every role folder, so new folders need no `.gitignore` change. Each worktree has its own `.secrets/`. A key copied into a worktree is a second copy of the secret, and it disappears with that worktree (see the security ideas).

## Get the App ID, installation ID and key from GitHub

Use the helper. It finds the account type itself, so the steps work for a user-owned or an organization-owned App. Run it from the repository root.

1. **Open the pages.** This opens the App list, the installations page, and the App's settings page:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Owner <owner> -AppSlug <app-slug> -OpenPages
   ```

2. **Copy the App ID.** It is under *About* on the App's settings page. The helper also reads it when the App is public.
3. **Create the key.** On the same page, under *Private keys*, click *Generate a private key*. GitHub creates keys only in the web page, so the user must click it. The browser downloads a `.pem` file.
4. **Choose where the key lives, then move it.** Ask the user first. Do not pick a location yourself:
   - **Repo** keeps the key in `.secrets\<role>\`. Git ignores it, and it stays in this worktree. Use it when the key only needs to work here.
   - **User** moves the key to `%USERPROFILE%\.factory\bot-keys\<role>\`. Every worktree can use it, and deleting a worktree does not delete the key. It is outside the repository, so it cannot be committed by accident.

   The helper then checks the file is a PEM private key that loads, renames it to `<role>-auth-key.pem`, removes inherited file access so only the user can read it, and never prints it:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -ImportKeyFrom "$HOME\Downloads\<downloaded-file>.pem" -Role <role> -KeyLocation Repo
   ```

   Use `-KeyLocation User` for the other choice.

5. **Verify the key and get the installation ID.** This signs a request with the key and reads the App's identity and the installation for the repository. It mints no token:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Owner <owner> -Repo <repo> -AppSlug <app-slug> -AppId <app-id> -KeyPath .\.secrets\<role>\<role>-auth-key.pem
   ```

   Without `-Repo`, it lists every installation of the App. If none is listed, install the App on the repository first, from the Installations page the helper opened.

**What the helper cannot do.** It cannot create the key, because GitHub allows that only in the web page. It cannot read installation IDs with the `gh` CLI login, because listing installations needs a token issued to the App, so the key check is how the ID is read. The user must own the App, or be an organization owner or admin.

**Verified:** against the reviewer App, the helper returned App ID `6155654` and installation ID `191385545` for `iDorgham/Software-Factory`, with the expected repository selection. It printed no key. A wrong App ID stops with a generic error, and a non-PEM file is refused before anything moves.

## Run the reviewer login

In a dedicated PowerShell 7.2+ window at the repository root:

```powershell
. .\.secrets\reviewer\reviewer-auth.ps1
```

Use dot-sourcing (`. `). A plain `pwsh -File` runs in a child process, and `GH_TOKEN` disappears when it exits. The script verifies the App identity, the installation, and that the token covers only `iDorgham/Software-Factory`. It prints the expiry and no token, and it posts nothing.

Run it only when the user asks. Tokens expire in about an hour.

**Reviewer scope.** The login requests `contents: read`, `checks: read`, `issues: write` and `pull_requests: read`. The policy excludes PR write because it allows approvals, and a PR comment needs only issues write. The App's installed permissions must match. If they are broader, the owner lowers them in the App settings.

## Add another bot

1. Create or choose the GitHub App, and install it on the single repository it needs.
2. Give it the fewest permissions the job needs. Read-only is the default.
3. Get the App ID, App slug and installation ID with the helper (see above). These are identifiers, not secrets.
4. Choose the role name, for example `docs`. If the bot acts as a new identity in the factory, add it to `identities` in `.factory/policy.yaml`. That file is an escalation path, so the owner merges the change. Walk through the checklist in the reference file.
5. Write the filled login script with the helper, using the same key-location choice as step 6. It checks every value first. If a key already exists, it checks that key against GitHub before writing. It refuses to overwrite an existing script, and it notes whether the App is a listed identity in `.factory/policy.yaml`:

   ```powershell
   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Scaffold -Role docs -Owner <owner> -Repo <repo> -AppSlug <app-slug> -AppId <app-id> -InstallationId <installation-id> -KeyLocation Repo
   ```

   Add `-PermissionsJson` for the task's scopes. The default is read-only. The reviewer needs `'{"contents":"read","checks":"read","issues":"write","pull_requests":"read"}'`.

6. Ask the user the key-location question from step 4 (Repo or User), then move the key with the helper. Use the same `-KeyLocation` in both commands.
7. Confirm the key is ignored and not staged:

   ```powershell
   git check-ignore -v .secrets\docs\docs-auth-key.pem
   git status --short
   ```

   Only the skill and kit files should appear. Nothing under `.secrets` should.

8. Log in when needed, in the same window:

   ```powershell
   . .\.secrets\docs\docs-auth.ps1
   ```

The template at `templates/bot-auth-wrapper.ps1` is the source the helper fills. Edit the template, not the generated scripts, when the login logic changes.

To grant a write scope for one task, add `PermissionsJson` to the wrapper, for example `'{"contents":"read","pull_requests":"write"}'`. Remove it afterward. The default is read-only.

## Troubleshooting

The login script names the stage that failed, and gives no HTTP detail on purpose. Match the stage to the cause:

| Message says | Likely cause | Fix |
| --- | --- | --- |
| "...while checking inputs" | The key is not at `.secrets\<role>\<role>-auth-key.pem`, or a placeholder is wrong | Check the file name and location. Run the helper's key import. |
| "...while signing the App authentication request" | The key file is not a valid RSA PEM | Generate a new key in the App settings and import it again. |
| "Key check failed before writing" (scaffold) | GitHub rejects the App ID or key, or the App is not installed on the repository | Re-run the helper with `-AppId` and `-KeyPath` to see the reason. Nothing was written. |
| "The file has a PEM header, but its key does not load" | Truncated or corrupted download | Generate a new key in the App settings and import it again. The old one is untouched. |
| "...while verifying the App identity" | App ID does not match the key, or the App slug is wrong | Re-run the helper with `-AppId` and `-KeyPath`. The key belongs to one App only. |
| "Policy warning ... not in .factory/policy.yaml" | The App is not a listed identity in the repository's policy | The owner adds the identity through review. The bot should not act as an identity until then. |
| "...while verifying the installation" | Wrong installation ID, or the installation is suspended | Re-run the helper without `-Repo` to list installation IDs. Check the Installations page. |
| "...while requesting the installation token" | The request asks for more permission than the App has | Lower `PermissionsJson`, or the owner grants the permission in the App settings. |
| "...while verifying repository scope" | The installation covers more than one repository | On the Installations page, set repository access to *Only select repositories*. |
| `GH_TOKEN` is empty after a login | The script ran in a child process | Dot-source it (`. .\...`), do not use `pwsh -File`. |
| Clock-related failures | The machine clock is wrong, so the token's issued-at time is rejected | Sync the Windows clock. The script already backdates the issued-at time by 60 seconds. |

If the stage is unclear, run the helper's key check first. It isolates the App ID, key and installation steps without minting a token.

## Rules for the agent

- Check `git status` before any commit. The `.secrets/` folder must not appear. If it does, stop and tell the user.
- Confirm with `git check-ignore -v <path>` after moving any key or script.
- Never write `GH_TOKEN`, the token response, or the JWT to a file, transcript or PR.
- Keep the key out of Claude's context. Report only paths, exit status, the IDs, and the expiry line.
- When a key is retired, ask the user to revoke it in the App settings and delete the local file. Do not keep old keys.

## Security ideas (ranked by value)

1. **Prefer the User key location when the key should outlive a worktree.** Choose `-KeyLocation User` at import. Worktrees under `D:\worktrees\` then share one copy, and a deleted worktree cannot take the key with it. Use Repo only when the key must stay with this worktree.
2. **Encrypt the key at rest.** Use Windows DPAPI through `Microsoft.PowerShell.SecretManagement` with the SecretStore vault, or Windows Credential Manager. A stolen file is then useless without the user's login.
3. **Restrict file permissions.** Remove inherited access and grant only the current user, for example `icacls <file> /inheritance:r /grant:r "$env:USERNAME:(R)"`.
4. **Keep tokens short-lived and session-only.** They already expire in about an hour. Never persist `GH_TOKEN`. Clear it when the window closes.
5. **Least privilege per task.** Scope each App to one repository, default to read, and add write only for a named task. The reviewer's login already requests read on pull requests. Confirm the App's installed permissions match.
6. **Add secret scanning before commit.** Install `gitleaks` as a pre-commit hook, and turn on GitHub secret scanning and push protection for the repository.
7. **Use branch protection.** Require a human approval before merge, so a bot cannot merge its own review.
8. **Rotate keys on a schedule.** A GitHub App can hold more than one key. Add the new key, switch the script, delete the old one. Keep a calendar reminder and record the key's creation date in the bot's notes.
9. **Audit App activity.** Check the App's audit log in GitHub monthly for unexpected installs or token use.
10. **Long term, drop local keys.** Mint tokens in GitHub Actions with OIDC or a self-hosted runner, so no long-lived key sits on a laptop.

## Verify before reporting done

- Run the offline tests: `.\.agents\skills\factory-bot-auth\scripts\Test-FactoryBotAuth.ps1`. They check every script's parsing, the placeholder guard, scaffold validation and overwrite refusal, the key-location choice, the policy check, and every import refusal. They touch only a temporary folder.
- Run `-IncludeNetwork` when GitHub is reachable. It sends a throwaway key to GitHub and checks that it is rejected cleanly.
- `git check-ignore -v` lists every secret file. The test suite checks this too.
- `git status --short` does not show `.secrets/`.
- `node scripts/check-kit.mjs` passes after any change to the skill's Markdown or links.
- Report the exact commands and results. Say when a live login was not tested. A live login needs the user's real key and an explicit request.
