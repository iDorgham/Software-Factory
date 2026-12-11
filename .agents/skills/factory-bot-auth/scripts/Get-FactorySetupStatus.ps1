# Requires PowerShell 7.2+. Optional: an authenticated GitHub CLI (gh) for the Actions checks.
# Read-only status for the factory's GitHub Apps and decision workflow. It reads file names and
# GitHub settings, never key contents, and changes nothing.
#
#   .\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1
#   .\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1 -Repo iDorgham/Software-Factory
#   .\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1 -Repo iDorgham/Software-Factory -Json
#
# Each line says what is done, what is missing, and the exact page to open for it.
# -Json prints one object per row instead: item, state, done (true/false), next, link.
# Other skills (factory-onboard, factory-review, factory-setup) read that output.
[CmdletBinding()]
param([string]$Repo, [switch]$Json)

$ErrorActionPreference = 'Stop'

if (-not $Repo) {
    $remote = git config --get remote.origin.url 2>$null
    # Keep the whole name; strip only a terminal .git and a trailing slash.
    if ($remote -match 'github\.com[:/]([^/]+/[^/]+?)(?:\.git)?/?\s*$') { $Repo = $Matches[1] }
}
if (-not $Repo) { throw 'Give -Repo owner/name (no GitHub remote was found).' }

# Identities and mode from the policy. Values may be quoted and may end in [bot].
$policy = @{}
$policyFile = Join-Path '.factory' 'policy.yaml'
if (Test-Path -LiteralPath $policyFile -PathType Leaf) {
    $policyText = Get-Content -LiteralPath $policyFile -Raw
    foreach ($m in [regex]::Matches($policyText, '(?m)^\s*(developer|reviewer|decision_publisher|mode):\s*("[^"]*"|''[^'']*''|[^\s#]+)')) {
        $policy[$m.Groups[1].Value] = $m.Groups[2].Value.Trim('"', "'") -replace '\[bot\]$', ''
    }
}

$keyRoot = if ($env:FACTORY_BOT_KEY_ROOT) { $env:FACTORY_BOT_KEY_ROOT } else { Join-Path $env:USERPROFILE '.factory\bot-keys' }
$lines = [System.Collections.Generic.List[string]]::new()
$rows = [System.Collections.Generic.List[object]]::new()
function Add-Line([string]$Item, [string]$State, [string]$Next, [string]$Link = '') {
    $rows.Add([pscustomobject]@{
        item  = $Item
        state = $State
        done  = ($Next -eq 'None')
        next  = $(if ($Next -eq 'None') { '' } else { $Next })
        link  = $Link
    })
    $tail = if ($Link) { " -> $Link" } else { '' }
    if ($Next -eq 'None') { $lines.Add(("{0,-36} {1}" -f $Item, $State)); return }
    $lines.Add(("{0,-36} {1}`n{2,-36}   next: {3}{4}" -f $Item, $State, '', $Next, $tail))
}

# GitHub-side state, read once. Without an authenticated gh, these rows say so.
$hasGh = [bool](Get-Command gh -ErrorAction SilentlyContinue)
if ($hasGh) {
    gh auth status *> $null
    if ($LASTEXITCODE -ne 0) { $hasGh = $false; $ghNotLoggedIn = $true }
}
$envExists = $false; $envUnreadable = $false; $clientSet = $false; $keySet = $false; $actionsEnabled = $null
if ($hasGh) {
    $envProbe = gh api "repos/$Repo/environments/factory-decision" 2>&1
    $envExists = $LASTEXITCODE -eq 0
    # Only a 404 means missing. Anything else (permissions, network) is unknown, not missing.
    if (-not $envExists -and "$envProbe" -notmatch 'HTTP 404') { $envUnreadable = $true }
    if ($envExists) {
        $varNames = @(gh variable list --env factory-decision --repo $Repo --json name --jq '.[].name' 2>$null)
        $secretNames = @(gh secret list --env factory-decision --repo $Repo --json name --jq '.[].name' 2>$null)
        $clientSet = $varNames -contains 'FACTORY_DECISION_APP_CLIENT_ID'
        $keySet = $secretNames -contains 'FACTORY_DECISION_APP_PRIVATE_KEY'
    }
    $actionsEnabled = (gh api "repos/$Repo/actions/permissions" --jq '.enabled' 2>$null)
}

if (-not $Json) {
    Write-Host "Factory setup status for $Repo"
    Write-Host ''
}

# Policy
$requiredPolicyKeys = @('developer', 'reviewer', 'decision_publisher', 'mode')
$missingPolicyKeys = @($requiredPolicyKeys | Where-Object { -not $policy[$_] })
# The mode must be one the policy template allows. Any other value is an invalid policy, not a done one.
if ($policy['mode'] -and $policy['mode'] -notin @('report-only', 'publish')) { $missingPolicyKeys += 'mode (report-only or publish)' }
if ($policy.Count -eq 0) {
    Add-Line 'Policy file (.factory/policy.yaml)' 'missing' 'Create it from the template through an owner PR' "https://github.com/$Repo/blob/main/docs/automation/factory.policy.yaml"
} elseif ($missingPolicyKeys.Count -gt 0) {
    Add-Line 'Policy file' "incomplete; missing $($missingPolicyKeys -join ', ')" 'Complete the identity and mode fields through an owner PR' "https://github.com/$Repo/blob/main/.factory/policy.yaml"
} else {
    Add-Line 'Policy file' "found, mode $($policy['mode'])" 'None'
}

# Apps and keys, by role. The policy supplies each App's slug.
$roles = [ordered]@{ reviewer = 'reviewer'; decision = 'decision_publisher'; developer = 'developer' }
foreach ($role in $roles.Keys) {
    $slug = $policy[$roles[$role]]
    if (-not $slug) {
        Add-Line "$role App" 'not named in policy' "Add the $role identity to .factory/policy.yaml through an owner PR" "https://github.com/$Repo/blob/main/.factory/policy.yaml"
        continue
    }

    $folder = Join-Path '.secrets' $role
    $metaFile = Join-Path $folder "$role-app.json"
    $repoKey = Join-Path $folder "$role-auth-key.pem"
    $userKey = Join-Path (Join-Path $keyRoot $role) "$role-auth-key.pem"
    $loginScript = Join-Path $folder "$role-auth.ps1"

    if ($role -eq 'decision') {
        $appState = if ($clientSet -and $keySet) { 'created; client ID and key set in factory-decision' } elseif ($clientSet -or $keySet) { 'partly set in factory-decision' } else { 'not set in factory-decision' }
        $appNext = if ($clientSet -and $keySet) { 'None' } else { 'New-FactoryGitHubApp -Preset decision -KeyLocation Actions (or Set-FactoryDecisionSecrets for an existing App)' }
        Add-Line "decision App ($slug)" $appState $appNext "https://github.com/$Repo/settings/environments"
        continue
    }

    $keyWhere = if (Test-Path -LiteralPath $repoKey -PathType Leaf) { 'Repo' } elseif (Test-Path -LiteralPath $userKey -PathType Leaf) { 'User' } else { '' }
    if (Test-Path -LiteralPath $metaFile -PathType Leaf) {
        $meta = Get-Content -LiteralPath $metaFile -Raw | ConvertFrom-Json
        # A copied or stale record must not count as done for this policy and repository.
        # The record stores the repository name without the owner.
        $recordMatches = ([string]$meta.slug -ceq [string]$slug) -and ([string]$meta.owner -ieq $Repo.Split('/')[0]) -and ([string]$meta.installed_repo -ieq $Repo.Split('/')[-1])
        if ($meta.installation_id -and $recordMatches) {
            Add-Line "$role App ($slug)" "created, App ID $($meta.app_id), installed on $($meta.installed_repo)" 'None'
        }
        elseif ($meta.installation_id) {
            Add-Line "$role App ($slug)" "recorded for $($meta.slug) on $($meta.installed_repo), not $slug on $Repo" "Record the App for this policy and repository: Find-FactoryAppIds -RecordApp -Role $role -Owner $($Repo.Split('/')[0]) -AppId $($meta.app_id) -AppSlug $slug -Repo $($Repo.Split('/')[-1])" "https://github.com/apps/$slug/installations/new"
        }
        else {
            Add-Line "$role App ($slug)" "created, App ID $($meta.app_id); install not confirmed" "Install it on $Repo (only that repository), then Find-FactoryAppIds -RecordApp -Repo $($Repo.Split('/')[-1]) to confirm" "https://github.com/apps/$($meta.slug)/installations/new"
        }
    }
    elseif ($keyWhere) {
        Add-Line "$role App ($slug)" 'key present; the App is not recorded' "Find-FactoryAppIds -RecordApp -Role $role -Owner $($Repo.Split('/')[0]) -AppId <App ID from its settings> -AppSlug $slug -Repo $($Repo.Split('/')[-1])" "https://github.com/settings/apps/$slug"
    }
    else {
        Add-Line "$role App ($slug)" 'not created' "New-FactoryGitHubApp -Preset $role -KeyLocation Repo or User" 'https://github.com/settings/apps/new'
    }

    if ($keyWhere) { Add-Line "$role key" "stored ($keyWhere)" 'None' }
    else { Add-Line "$role key" 'missing' 'Create the App (the key is saved automatically), or import a downloaded key' }

    if (Test-Path -LiteralPath $loginScript -PathType Leaf) {
        $scripted = Get-Content -LiteralPath $loginScript -Raw
        $scope = if ($scripted -match "PermissionsJson\s*=\s*'([^']*)'") { $Matches[1] } else { 'unknown' }
        Add-Line "$role login script" "written; scopes $scope" 'None'
    }
    else {
        Add-Line "$role login script" 'missing' 'Scaffold it once the App and key exist'
    }
}

# Decision workflow
if ($hasGh) {
    if ($envUnreadable) {
        Add-Line 'Actions environment factory-decision' 'could not be read' 'Check gh authentication and admin rights on the repository' "https://github.com/$Repo/settings/environments"
        Add-Line 'Decision client ID (variable)' 'unknown' 'Fix the environment read first' "https://github.com/$Repo/settings/environments"
        Add-Line 'Decision private key (secret)' 'unknown' 'Fix the environment read first' "https://github.com/$Repo/settings/environments"
    }
    else {
        Add-Line 'Actions environment factory-decision' $(if ($envExists) { 'exists' } else { 'missing' }) $(if ($envExists) { 'None' } else { 'Set-FactoryDecisionSecrets creates it' }) "https://github.com/$Repo/settings/environments"
        Add-Line 'Decision client ID (variable)' $(if ($clientSet) { 'set' } else { 'missing' }) $(if ($clientSet) { 'None' } else { 'Set-FactoryDecisionSecrets' }) "https://github.com/$Repo/settings/environments"
        Add-Line 'Decision private key (secret)' $(if ($keySet) { 'set' } else { 'missing' }) $(if ($keySet) { 'None' } else { 'New-FactoryGitHubApp -Preset decision -KeyLocation Actions' }) "https://github.com/$Repo/settings/environments"
    }
    $enabledText = if ($actionsEnabled -eq 'true') { 'yes' } else { "not confirmed ($actionsEnabled)" }
    $enabledNext = if ($actionsEnabled -eq 'true') { 'None' } else { 'If the decision workflow does not start, allow it in Actions settings' }
    Add-Line 'Actions enabled' $enabledText $enabledNext "https://github.com/$Repo/settings/actions"
}
else {
    $ghText = if ($ghNotLoggedIn) { 'installed but not logged in' } else { 'not installed' }
    Add-Line 'GitHub CLI (gh)' $ghText 'Install from https://cli.github.com and run gh auth login; GitHub-side checks are skipped' 'https://cli.github.com'
}

# Reviewer scope: the policy's accepted deviation must match the script the reviewer uses.
$reviewerScript = Join-Path '.secrets\reviewer' 'reviewer-auth.ps1'
if (Test-Path -LiteralPath $reviewerScript -PathType Leaf) {
    $scopeText = Get-Content -LiteralPath $reviewerScript -Raw
    $scope = if ($scopeText -match "PermissionsJson\s*=\s*'([^']*)'") { $Matches[1] } else { '' }
    $writes = $scope -match '"pull_requests":"write"'
    $note = if ($writes) { 'matches the policy (owner decision)' } else { 'the policy and the owner decision require pull_requests write; regenerate the login script' }
    Add-Line 'Reviewer PR scope' $(if ($writes) { 'pull_requests write' } else { 'pull_requests read' }) "Owner confirms the scope ($note)" "https://github.com/$Repo/settings/rules"
}

if ($Json) {
    # ConvertTo-Json turns a one-item list into an object, so wrap it in an array.
    ConvertTo-Json -InputObject @($rows) -Depth 3
} else {
    $lines | ForEach-Object { Write-Host $_ }
}
