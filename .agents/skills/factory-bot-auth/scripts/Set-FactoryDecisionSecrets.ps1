# Requires PowerShell 7.2+ and an authenticated GitHub CLI (gh) with admin rights on the repository.
# Stores the decision App's client ID (a variable) and private key (a secret) in the
# factory-decision environment, which .github/workflows/factory-decision.yml reads.
#
# The key goes to gh over standard input. It is never printed, and the script does not keep a copy.
# An existing environment is left alone, so its protection rules are not reset.
#
#   .\.agents\skills\factory-bot-auth\scripts\Set-FactoryDecisionSecrets.ps1 -Repo iDorgham/Software-Factory -ClientId Iv23xxxx -KeyPath C:\path\key.pem -WhatIf
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)][string]$Repo,
    [Parameter(Mandatory)][string]$ClientId,
    [Parameter(Mandatory)][string]$KeyPath,
    [string]$Environment = 'factory-decision'
)

$ErrorActionPreference = 'Stop'

if ($Repo -notmatch '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})/[A-Za-z0-9._-]+$') { throw '-Repo must be owner/name.' }
if ($ClientId -notmatch '^[A-Za-z0-9.]+$') { throw '-ClientId has unexpected characters.' }
if (-not (Test-Path -LiteralPath $KeyPath -PathType Leaf)) { throw 'The key file was not found.' }
if ((Get-Item -LiteralPath $KeyPath).Length -gt 10KB) { throw 'The file is too large to be a GitHub App key.' }

$rsa = [Security.Cryptography.RSA]::Create()
try { $rsa.ImportFromPem([IO.File]::ReadAllText($KeyPath)) }
catch { throw 'The key file does not load as an RSA private key. Nothing was changed.' }
finally { $rsa.Dispose() }

$gh = Get-Command gh -ErrorAction SilentlyContinue
if (-not $gh) { throw 'GitHub CLI (gh) is not installed. Install it from https://cli.github.com and run gh auth login.' }

# The environment is created only when it does not already exist.
$environmentExists = $true
gh api "repos/$Repo/environments/$Environment" --silent 2>$null
if ($LASTEXITCODE -ne 0) { $environmentExists = $false }

if (-not $environmentExists) {
    if ($PSCmdlet.ShouldProcess("$Repo environment $Environment", 'create environment')) {
        gh api -X PUT "repos/$Repo/environments/$Environment" --silent
        if ($LASTEXITCODE -ne 0) { throw 'Could not create the environment. Check that gh has admin rights on the repository.' }
    }
}
else { Write-Host "Environment $Environment already exists; it was left unchanged." }

if ($PSCmdlet.ShouldProcess("$Repo / $Environment", 'set variable FACTORY_DECISION_APP_CLIENT_ID')) {
    gh variable set FACTORY_DECISION_APP_CLIENT_ID --env $Environment --repo $Repo --body $ClientId
    if ($LASTEXITCODE -ne 0) { throw 'Could not set the client ID variable.' }
}

if ($PSCmdlet.ShouldProcess("$Repo / $Environment", 'set secret FACTORY_DECISION_APP_PRIVATE_KEY (from standard input)')) {
    Get-Content -LiteralPath $KeyPath -Raw | gh secret set FACTORY_DECISION_APP_PRIVATE_KEY --env $Environment --repo $Repo
    if ($LASTEXITCODE -ne 0) { throw 'Could not set the private key secret.' }
}

if ($PSCmdlet.ShouldProcess($Repo, 'verify names')) {
    # Names and dates only. Values are never readable through the CLI.
    Write-Host 'Stored names (values are never shown):'
    gh variable list --env $Environment --repo $Repo
    gh secret list --env $Environment --repo $Repo
}
