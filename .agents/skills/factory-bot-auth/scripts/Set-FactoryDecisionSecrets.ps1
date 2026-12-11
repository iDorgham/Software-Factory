# Requires PowerShell 7.2+ and an authenticated GitHub CLI (gh) with admin rights on the repository.
# Stores the decision App's client ID (a variable) and private key (a secret) in the
# factory-decision environment, which .github/workflows/factory-decision.yml reads.
#
# The environment is limited to the repository's default branch, because the decision workflow runs
# from pull_request_target and workflow_run, which use the default branch. The key is stored only after
# that limit is confirmed.
#
# The key goes to gh over standard input. It is never printed, and the script does not keep a copy.
# An existing environment is not reset. It must already allow only the default branch, or the script stops.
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

# The file must hold a private RSA key. A public key, or a key whose private parameters are missing, would
# fail every workflow authentication later, so it is rejected here before anything is uploaded.
$rsa = [Security.Cryptography.RSA]::Create()
try {
    $rsa.ImportFromPem([IO.File]::ReadAllText($KeyPath))
    $parameters = $rsa.ExportParameters($true)
    if ($null -eq $parameters.D -or $parameters.D.Length -eq 0) { throw 'no private exponent' }
}
catch { throw 'The key file does not load as an RSA private key. Nothing was changed.' }
finally { $rsa.Dispose() }

$gh = Get-Command gh -ErrorAction SilentlyContinue
if (-not $gh) { throw 'GitHub CLI (gh) is not installed. Install it from https://cli.github.com and run gh auth login.' }

$defaultBranch = (gh repo view $Repo --json defaultBranchRef -q '.defaultBranchRef.name') 2>$null
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($defaultBranch)) {
    # A dry run reports what it cannot check and changes nothing. A real run stops here.
    if ($WhatIfPreference) {
        Write-Host "What if: $Repo could not be read (check gh authentication and repository access). A real run would stop here. Nothing was changed."
        exit 0
    }
    throw "Could not read the default branch of $Repo. Check gh authentication and repository access. Nothing was changed."
}

# Read the environment. Only HTTP 404 means it is missing; any other failure stops the run.
$environmentJson = gh api "repos/$Repo/environments/$Environment" 2>&1
$environmentStatus = $LASTEXITCODE
if ($environmentStatus -ne 0 -and "$environmentJson" -notmatch 'HTTP 404' -and $WhatIfPreference) {
    Write-Host "What if: the environment $Environment could not be read. A real run would stop here. Nothing was changed."
    exit 0
}
if ($environmentStatus -eq 0) {
    # gh returns the JSON as several lines. Join them before parsing, or the parse fails on valid environments.
    $environment = (@($environmentJson) -join "`n") | ConvertFrom-Json
    $policy = $environment.deployment_branch_policy
    $branchPolicies = gh api "repos/$Repo/environments/$Environment/deployment-branch-policies" -q '.branch_policies[].name' 2>$null
    $onlyDefault = $null -ne $policy -and [bool]$policy.custom_branch_policies -and (@($branchPolicies) -contains $defaultBranch) -and (@($branchPolicies).Count -eq 1)
    if (-not $onlyDefault) {
        throw "The existing environment $Environment does not allow only '$defaultBranch'. Restrict it in the repository settings, then run this again. Nothing was changed."
    }
    Write-Host "Environment $Environment already exists and allows only '$defaultBranch'; it was left unchanged."
}
elseif ("$environmentJson" -match 'HTTP 404') {
    if ($PSCmdlet.ShouldProcess("$Repo environment $Environment", "create environment limited to '$defaultBranch'")) {
        $policyBody = @{ deployment_branch_policy = @{ protected_branches = $false; custom_branch_policies = $true } } | ConvertTo-Json -Compress
        $policyBody | gh api -X PUT "repos/$Repo/environments/$Environment" --input - --silent
        if ($LASTEXITCODE -ne 0) { throw 'Could not create the environment. Check that gh has admin rights on the repository.' }
        gh api -X POST "repos/$Repo/environments/$Environment/deployment-branch-policies" -f name=$defaultBranch --silent
        if ($LASTEXITCODE -ne 0) { throw "Could not limit the environment to '$defaultBranch'. The environment was created without a key; remove it and run this again." }
    }
}
else {
    throw 'Could not read the environment, and the error is not a missing environment. Check gh authentication and admin rights. Nothing was changed.'
}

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
