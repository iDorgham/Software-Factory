# Per-bot login wrapper template (tracked, contains no secrets).
#
# Copy to .secrets\<role>\<role>-auth.ps1, then replace every __PLACEHOLDER__:
#   __ROLE__            short lowercase role name, e.g. docs (also the folder name)
#   __APP_ID__          GitHub App ID (number, as text)
#   __INSTALLATION_ID__ installation ID for the target account
#   __APP_SLUG__        the App's slug without [bot], e.g. factory-reviewer-idorgham
#   __OWNER__           account that installed the App, e.g. iDorgham
#   __REPO__            the single repository the token may access, e.g. Software-Factory
#
# The key must sit beside this script as <role>-auth-key.pem.
# Run in a PowerShell 7.2+ window at the repository root with dot-sourcing:
#   . .\.secrets\<role>\<role>-auth.ps1

$generic = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..\.agents\skills\factory-bot-auth\scripts\Get-FactoryBotToken.ps1')).Path

$botArgs = @{
    AppId          = '__APP_ID__'
    InstallationId = '__INSTALLATION_ID__'
    AppSlug        = '__APP_SLUG__'
    Owner          = '__OWNER__'
    Repo           = '__REPO__'
    KeyPath        = Join-Path $PSScriptRoot '__ROLE__-auth-key.pem'
    # Read-only by default. To grant write scopes for one task, add, for example:
    # PermissionsJson = '{"contents":"read","pull_requests":"write"}'
}

. $generic @botArgs
