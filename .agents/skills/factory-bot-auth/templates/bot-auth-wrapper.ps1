# Per-bot login wrapper template (tracked, contains no secrets).
#
# Copy to .secrets\<role>\<role>-auth.ps1. The role is read from this file's name,
# so the key is always expected at .secrets\<role>\<role>-auth-key.pem.
# Then replace each __PLACEHOLDER__ below (five values, not the role):
#   __APP_ID__          GitHub App ID (number, as text)
#   __INSTALLATION_ID__ installation ID for the target account
#   __APP_SLUG__        the App's slug without [bot], e.g. factory-reviewer-idorgham
#   __OWNER__           account that installed the App, e.g. iDorgham
#   __REPO__            the single repository the token may access, e.g. Software-Factory
#
# Run in a PowerShell 7.2+ window at the repository root with dot-sourcing:
#   . .\.secrets\<role>\<role>-auth.ps1

$role = (Split-Path -Leaf $PSCommandPath) -replace '-auth\.ps1$', ''

$botArgs = @{
    AppId          = '__APP_ID__'
    InstallationId = '__INSTALLATION_ID__'
    AppSlug        = '__APP_SLUG__'
    Owner          = '__OWNER__'
    Repo           = '__REPO__'
    KeyPath        = Join-Path $PSScriptRoot "$role-auth-key.pem"
    # Read-only by default. To grant write scopes for one task, add, for example:
    # PermissionsJson = '{"contents":"read","pull_requests":"write"}'
}

# Refuse to run while a placeholder is still unfilled, so nothing is sent to GitHub with a template value.
$unfilled = @($botArgs.Values | Where-Object { "$_" -match '__[A-Z_]+__' })
if ($unfilled.Count -gt 0 -or $role -match '__') {
    throw 'Fill in every __PLACEHOLDER__ in this script before logging in. Nothing was sent to GitHub.'
}

$generic = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..\.agents\skills\factory-bot-auth\scripts\Get-FactoryBotToken.ps1')).Path
. $generic @botArgs
