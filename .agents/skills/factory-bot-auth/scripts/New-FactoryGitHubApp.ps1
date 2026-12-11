# Requires PowerShell 7.2+
# Creates a factory GitHub App in one click, with GitHub's manifest flow.
#
# The user clicks "Create GitHub App" once on GitHub. GitHub then creates the App, the App ID
# and the private key. This script receives the result on localhost and stores it. The user never
# downloads, renames or moves a key by hand, and the key is never printed.
#
#   .\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset reviewer -Owner iDorgham -KeyLocation Repo
#   .\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset decision -Owner iDorgham -KeyLocation Actions -Repo iDorgham/Software-Factory
#
# -KeyLocation
#   Repo     .secrets\<role>\<role>-auth-key.pem (ignored by git, this worktree only)
#   User     %USERPROFILE%\.factory\bot-keys\<role>\<role>-auth-key.pem (shared by worktrees)
#   Actions  uploaded to the factory-decision environment of -Repo, then deleted locally.
#            Only for the decision preset, which the decision workflow reads from there.
#
# The App's ID, slug and client ID (not secret) are saved to .secrets\<role>\<role>-app.json,
# so later steps read them instead of asking the user to copy them.
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('reviewer', 'decision', 'developer')][string]$Preset,
    [Parameter(Mandatory)][string]$Owner,
    [string]$Role,
    [string]$AppName,
    [ValidateSet('Repo', 'User', 'Actions')][string]$KeyLocation,
    [string]$Repo,
    # Set this when the account lookup cannot be reached: the owner decides, the script does not guess.
    [ValidateSet('User', 'Organization')][string]$AccountType,
    [int]$Port = 8765,
    [int]$TimeoutSeconds = 900,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'

$ownerRegex = '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$'
$repoRegex = '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})/[A-Za-z0-9._-]+$'
$keyRoot = if ($env:FACTORY_BOT_KEY_ROOT) { $env:FACTORY_BOT_KEY_ROOT } else { Join-Path $env:USERPROFILE '.factory\bot-keys' }
$apiHeaders = @{
    Accept = 'application/vnd.github+json'
    'X-GitHub-Api-Version' = '2022-11-28'
    'User-Agent' = 'factory-bot-auth'
}

# Each preset grants only what its role needs. Metadata read is added by GitHub.
# The reviewer's pull_requests write is the owner's decision, recorded in .factory/policy.yaml.
$presets = @{
    reviewer  = [ordered]@{ contents = 'read'; checks = 'read'; issues = 'write'; pull_requests = 'write' }
    decision  = [ordered]@{ contents = 'read'; checks = 'write'; issues = 'read'; pull_requests = 'read' }
    developer = [ordered]@{ contents = 'write'; pull_requests = 'write' }
}

if (-not $KeyLocation) {
    throw 'Choose where the key lives: -KeyLocation Repo, User, or Actions (decision preset only).'
}
if ($Owner -notmatch $ownerRegex) { throw '-Owner must be a GitHub login.' }
if ($KeyLocation -eq 'Actions') {
    if ($Preset -ne 'decision') { throw 'Only the decision preset can store its key in Actions.' }
    if (-not $Repo -or $Repo -notmatch $repoRegex) { throw 'Actions needs -Repo owner/name.' }
}
if (-not $Role) { $Role = $Preset }
if ($Role -notmatch '^[a-z0-9]+(-[a-z0-9]+)*$') { throw '-Role must be lowercase letters, digits and hyphens.' }
if (-not $AppName) { $AppName = "factory-$Preset-$($Owner.ToLower())" }
if ($AppName -notmatch '^[A-Za-z0-9][A-Za-z0-9 _.-]{0,33}$') { throw '-AppName must be 1 to 34 letters, digits, spaces, dots, dashes or underscores.' }

# Refuse to replace an existing role. Replacing it would disconnect its login script and could destroy its only key.
$existingMetadata = Join-Path (Join-Path '.secrets' $Role) "$Role-app.json"
$existingKey = switch ($KeyLocation) {
    'Repo' { Join-Path (Join-Path '.secrets' $Role) "$Role-auth-key.pem" }
    'User' { Join-Path (Join-Path $keyRoot $Role) "$Role-auth-key.pem" }
    default { $null }
}
if ((Test-Path -LiteralPath $existingMetadata) -or ($existingKey -and (Test-Path -LiteralPath $existingKey))) {
    throw "The role '$Role' already has an App or a key. Use another -Role, or remove its files first (see the App guide)."
}

# Personal or organization App. The account type comes from GitHub, or from -AccountType.
# A failed lookup stops the run: a silent guess could send an organization to the personal App page.
if ($AccountType) {
    $isOrg = $AccountType -eq 'Organization'
}
else {
    try {
        $account = Invoke-RestMethod -Uri "https://api.github.com/users/$Owner" -Headers $apiHeaders
        $isOrg = $account.type -eq 'Organization'
    }
    catch {
        throw "Could not read the account type of $Owner. Run again, or pass -AccountType User or -AccountType Organization."
    }
}

$settingsBase = if ($isOrg) { "https://github.com/organizations/$Owner/settings" } else { 'https://github.com/settings' }
$createUrl = "$settingsBase/apps/new"
$repoUrl = if ($Repo) { "https://github.com/$Repo" } else { "https://github.com/$Owner" }
$redirectUrl = "http://localhost:$Port/callback"
$startUrl = "http://localhost:$Port/start"
$state = [guid]::NewGuid().ToString('N')

$manifest = [ordered]@{
    name = $AppName
    url = $repoUrl
    redirect_url = $redirectUrl
    hook_attributes = [ordered]@{ url = $repoUrl; active = $false }
    public = $false
    default_permissions = $presets[$Preset]
    default_events = @()
}
$manifestJson = $manifest | ConvertTo-Json -Depth 4 -Compress
$formPage = @"
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Create $AppName</title></head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto;line-height:1.5">
<h1>Create the $Preset GitHub App</h1>
<p>Continuing to GitHub. The name and permissions are already filled in. Click <b>Create GitHub App</b> once. This page returns here by itself.</p>
<form id="f" action="$createUrl`?state=$state" method="post">
<input type="hidden" name="manifest" value="$([Net.WebUtility]::HtmlEncode($manifestJson))">
<button type="submit">Continue to GitHub</button>
</form>
<script>document.getElementById('f').submit();</script>
</body></html>
"@

function Send-FactoryHtml($Context, [int]$Status, [string]$Html) {
    $bytes = [Text.Encoding]::UTF8.GetBytes($Html)
    $Context.Response.StatusCode = $Status
    $Context.Response.ContentType = 'text/html; charset=utf-8'
    $Context.Response.ContentLength64 = $bytes.Length
    $Context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $Context.Response.OutputStream.Close()
}

$successPage = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Done</title></head><body style="font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto"><h1>GitHub App created</h1><p>You can close this tab and return to the terminal.</p></body></html>'
$failPage = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Not accepted</title></head><body style="font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto"><h1>Not accepted</h1><p>This link is stale or incomplete. Run the command again.</p></body></html>'

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() }
catch { throw "Could not listen on localhost port $Port. Close whatever uses it, or pass -Port." }

$created = $null
try {
    Write-Host "Create the App here: $startUrl"
    Write-Host "Expected App name: $AppName (you can change it on GitHub, but keep the name the policy lists)"
    if (-not $NoBrowser) { Start-Process $startUrl }

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    $pending = $listener.GetContextAsync()
    while ($null -eq $created) {
        $remaining = ($deadline - (Get-Date)).TotalMilliseconds
        if ($remaining -le 0) { throw 'Timed out waiting for GitHub. Run the command again.' }
        if (-not $pending.Wait([int][Math]::Min($remaining, 2000))) { continue }

        $context = $pending.Result
        $pending = $listener.GetContextAsync()
        $path = $context.Request.Url.AbsolutePath

        # Only this machine may use the listener. A Host header can be forged, so the caller's address is checked.
        if (-not [Net.IPAddress]::IsLoopback($context.Request.RemoteEndPoint.Address)) {
            Send-FactoryHtml $context 403 $failPage
            continue
        }

        if ($path -eq '/start') {
            Send-FactoryHtml $context 200 $formPage
        }
        elseif ($path -eq '/callback') {
            $code = $context.Request.QueryString['code']
            if ($context.Request.QueryString['state'] -ne $state -or $code -notmatch '^[A-Za-z0-9]+$') {
                Send-FactoryHtml $context 400 $failPage
            }
            else {
                try {
                    # The code is exchanged once, within an hour. The response holds the key, so it stays in memory only.
                    $created = Invoke-RestMethod -Method Post -Uri "https://api.github.com/app-manifests/$code/conversions" -Headers $apiHeaders -TimeoutSec 30
                    Send-FactoryHtml $context 200 $successPage
                }
                catch {
                    Send-FactoryHtml $context 502 $failPage
                    throw 'GitHub did not complete the App creation. The code lasts one hour; run the command again.'
                }
            }
        }
        else {
            Send-FactoryHtml $context 404 $failPage
        }
    }
}
finally {
    $listener.Stop()
    $listener.Close()
}

# Store the non-secret details, then the key. The key is never printed.
$roleFolder = Join-Path '.secrets' $Role
New-Item -ItemType Directory -Path $roleFolder -Force | Out-Null
$metadata = [ordered]@{
    role = $Role
    preset = $Preset
    owner = $Owner
    slug = [string]$created.slug
    app_id = [string]$created.id
    client_id = [string]$created.client_id
    created_utc = (Get-Date).ToUniversalTime().ToString('o')
}
$metadataFile = Join-Path (Resolve-Path -LiteralPath $roleFolder).Path "$Role-app.json"
[IO.File]::WriteAllText($metadataFile, ($metadata | ConvertTo-Json), [Text.UTF8Encoding]::new($false))

function Write-FactoryKeyFile([string]$Path, [string]$Pem) {
    New-Item -ItemType Directory -Path (Split-Path -Parent $Path) -Force | Out-Null
    [IO.File]::WriteAllText($Path, $Pem, [Text.UTF8Encoding]::new($false))
    icacls $Path /inheritance:r /grant:r "${env:USERNAME}:(R)" | Out-Null
    if ($LASTEXITCODE -ne 0) {
        # An unprotected key must not stay on disk. The App keeps its key list, so a new key can be generated.
        Remove-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
        throw "Could not restrict permissions on $Path, so the key was removed. Generate a new key for the App on GitHub."
    }
}

switch ($KeyLocation) {
    'Repo' {
        $keyPath = Join-Path $roleFolder "$Role-auth-key.pem"
        Write-FactoryKeyFile $keyPath $created.pem
        Write-Host "Key saved (Repo): $(Resolve-Path -LiteralPath $keyPath)"
    }
    'User' {
        $keyPath = Join-Path (Join-Path $keyRoot $Role) "$Role-auth-key.pem"
        Write-FactoryKeyFile $keyPath $created.pem
        Write-Host "Key saved (User): $keyPath"
    }
    'Actions' {
        $tempKey = Join-Path ([IO.Path]::GetTempPath()) ("factory-decision-" + [guid]::NewGuid().ToString('N') + '.pem')
        try {
            [IO.File]::WriteAllText($tempKey, $created.pem, [Text.UTF8Encoding]::new($false))
            & (Join-Path $PSScriptRoot 'Set-FactoryDecisionSecrets.ps1') -Repo $Repo -ClientId ([string]$created.client_id) -KeyPath $tempKey
            if ($LASTEXITCODE -ne 0) { throw 'Uploading the decision key failed. The local copy was deleted.' }
        }
        finally {
            Remove-Item -LiteralPath $tempKey -Force -ErrorAction SilentlyContinue
        }
        Write-Host "Key uploaded to the factory-decision environment of $Repo. No local copy remains."
    }
}

$installUrl = "https://github.com/apps/$($created.slug)/installations/new"
Write-Host ''
Write-Host "App created: $($created.slug) (App ID $($created.id))"
Write-Host "Metadata saved: $metadataFile"
Write-Host "Install it on the repository, choosing only that repository: $installUrl"
Write-Host 'Then run the status check, or scaffold the login script (it reads the App ID from the metadata).'
