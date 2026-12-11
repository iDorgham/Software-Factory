# Per-bot login wrapper template (tracked, contains no secrets).
#
# Do not fill this by hand. The helper writes the filled copy:
#   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Scaffold -Role <role> ...
# It replaces the quoted tokens: '__KEY_PATH__', '__PERMISSIONS_JSON__' and the five
# __APP_ID__, __INSTALLATION_ID__, __APP_SLUG__, __OWNER__, __REPO__ values.
#
# Run in a PowerShell 7.2+ window at the repository root with dot-sourcing:
#   . .\.secrets\<role>\<role>-auth.ps1

$botArgs = @{
    AppId           = '__APP_ID__'
    InstallationId  = '__INSTALLATION_ID__'
    AppSlug         = '__APP_SLUG__'
    Owner           = '__OWNER__'
    Repo            = '__REPO__'
    KeyPath         = '__KEY_PATH__'
    PermissionsJson = '__PERMISSIONS_JSON__'
}

# Refuse to run while a value is still a template token, so nothing reaches GitHub unfilled.
# Match only the exact tokens. A pattern would also reject valid names such as __FOO__.
# Each token is split in two so the helper's replacement cannot fill in this list itself.
$templateTokens = @(
    ('__APP_' + 'ID__'), ('__INSTALLATION_' + 'ID__'), ('__APP_' + 'SLUG__'), ('__OW' + 'NER__'),
    ('__RE' + 'PO__'), ('__KEY_' + 'PATH__'), ('__PERMISSIONS_' + 'JSON__')
)
$unfilled = @($botArgs.Values | Where-Object { $templateTokens -contains "$_" })
if ($unfilled.Count -gt 0) {
    throw 'Fill in every __PLACEHOLDER__ in this script before logging in. Nothing was sent to GitHub.'
}

$generic = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..\.agents\skills\factory-bot-auth\scripts\Get-FactoryBotToken.ps1')).Path
. $generic @botArgs
