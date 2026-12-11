# Requires PowerShell 7.2+
# Sets up a GitHub App bot: opens the GitHub settings pages, reads public App details,
# verifies a private key, lists installation IDs, moves a downloaded key to the place
# you choose, and writes a filled bot login script (-Scaffold).
#
# It talks to GitHub read-only: it mints no token, posts nothing and never prints a key.
# Run from the repository root.
#
#   Open the settings pages (user- or organization-owned App):
#     Find-FactoryAppIds.ps1 -Owner iDorgham -AppSlug factory-reviewer-idorgham -OpenPages
#
#   Verify a key and list installation IDs:
#     Find-FactoryAppIds.ps1 -Owner iDorgham -Repo Software-Factory -AppSlug factory-reviewer-idorgham -AppId 6155654 -KeyPath .secrets\reviewer\reviewer-auth-key.pem
#
#   Move a downloaded key, choosing where it lives:
#     Find-FactoryAppIds.ps1 -ImportKeyFrom "$HOME\Downloads\x.private-key.pem" -Role docs -KeyLocation Repo
#
#   Write a filled login script (checks the key first when one already exists):
#     Find-FactoryAppIds.ps1 -Scaffold -Role docs -Owner iDorgham -Repo Software-Factory -AppSlug factory-docs-idorgham -AppId 1234567 -InstallationId 7654321 -KeyLocation User
#
# -KeyLocation
#   Repo  keeps the key in .secrets\<role>\. Git ignores it, and it stays in this worktree.
#   User  moves it to %USERPROFILE%\.factory\bot-keys\<role>\. Worktrees share one copy,
#         and deleting a worktree does not delete the key.
[CmdletBinding()]
param(
    [string]$Owner,
    [string]$Repo,
    [string]$AppSlug,
    [string]$AppId,
    [string]$InstallationId,
    [string]$KeyPath,
    [switch]$OpenPages,
    [string]$ImportKeyFrom,
    [string]$Role,
    [ValidateSet('Repo', 'User')][string]$KeyLocation,
    # Least privilege by default. Give the reviewer issues write, because posting a comment needs it.
    [string]$PermissionsJson = '{"contents":"read","checks":"read","pull_requests":"read"}',
    [switch]$Scaffold,
    # Record an App that was created in the GitHub web UI (not by New-FactoryGitHubApp), so setup
    # and onboarding can read its IDs. Needs its key already stored for the role.
    [switch]$RecordApp
)

$ErrorActionPreference = 'Stop'

$roleRegex = '^[a-z0-9]+(-[a-z0-9]+)*$'
$slugRegex = '^[a-z0-9]+(-[a-z0-9]+)*$'
$ownerRegex = '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$'
$publicHeaders = @{
    Accept = 'application/vnd.github+json'
    'X-GitHub-Api-Version' = '2022-11-28'
    'User-Agent' = 'factory-bot-auth'
}
# Tests can point this at a temporary folder. The default is the user's key folder.
$keyRoot = if ($env:FACTORY_BOT_KEY_ROOT) { $env:FACTORY_BOT_KEY_ROOT } else { Join-Path $env:USERPROFILE '.factory\bot-keys' }

function ConvertTo-FactoryB64Url([byte[]]$Bytes) {
    [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}

function New-FactoryAppJwt([string]$Id, [string]$Path) {
    $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $header = ConvertTo-FactoryB64Url ([Text.Encoding]::UTF8.GetBytes((@{ alg = 'RS256'; typ = 'JWT' } | ConvertTo-Json -Compress)))
    $payload = ConvertTo-FactoryB64Url ([Text.Encoding]::UTF8.GetBytes((@{ iat = $now - 60; exp = $now + 540; iss = $Id } | ConvertTo-Json -Compress)))
    $unsigned = "$header.$payload"
    $rsa = [Security.Cryptography.RSA]::Create()
    try {
        $rsa.ImportFromPem([IO.File]::ReadAllText((Resolve-Path -LiteralPath $Path).Path))
        $signature = $rsa.SignData(
            [Text.Encoding]::UTF8.GetBytes($unsigned),
            [Security.Cryptography.HashAlgorithmName]::SHA256,
            [Security.Cryptography.RSASignaturePadding]::Pkcs1)
    }
    finally { $rsa.Dispose() }
    "$unsigned." + (ConvertTo-FactoryB64Url $signature)
}

# True only when the file holds an RSA private key that .NET can load. Never prints the key.
function Test-FactoryKeyParses([string]$Path) {
    $rsa = [Security.Cryptography.RSA]::Create()
    try {
        $rsa.ImportFromPem([IO.File]::ReadAllText($Path))
        return $true
    }
    catch { return $false }
    finally { $rsa.Dispose() }
}

function Get-FactoryKeyFolder([string]$Name, [string]$Location) {
    if ($Location -eq 'User') { return Join-Path $keyRoot $Name }
    return Join-Path '.secrets' $Name
}

# Asks GitHub whether this App ID and key are valid. Returns a result object, never throws on
# HTTP errors, so no response body or key material reaches the console.
function Invoke-FactoryKeyCheck([string]$Id, [string]$Path, [string]$Slug, [string]$Account, [string]$Name) {
    try {
        $headers = @{
            Authorization = 'Bearer ' + (New-FactoryAppJwt $Id $Path)
            Accept = 'application/vnd.github+json'
            'X-GitHub-Api-Version' = '2022-11-28'
            'User-Agent' = 'factory-bot-auth'
        }
        $app = Invoke-RestMethod -Uri 'https://api.github.com/app' -Headers $headers
        if ($Slug -and $app.slug -cne $Slug) {
            return @{ Ok = $false; Reason = 'this key belongs to a different App than the slug you gave' }
        }
        if ($Name) {
            $installation = Invoke-RestMethod -Uri "https://api.github.com/repos/$Account/$Name/installation" -Headers $headers
            return @{ Ok = $true; AppId = $app.id; Slug = $app.slug; Installations = @($installation) }
        }
        $all = Invoke-RestMethod -Uri 'https://api.github.com/app/installations?per_page=100' -Headers $headers
        return @{ Ok = $true; AppId = $app.id; Slug = $app.slug; Installations = @($all) }
    }
    catch {
        return @{ Ok = $false; Reason = 'GitHub did not accept this App ID and key, or the App is not installed on that repository' }
    }
}

function Write-FactoryInstallations($Result, [string]$Repository) {
    Write-Host "Key verified for App: id $($Result.AppId), slug $($Result.Slug)"
    if (@($Result.Installations).Count -eq 0) {
        Write-Host 'This App has no installations yet. Install it on a repository first.'
    }
    foreach ($item in @($Result.Installations)) {
        Write-Host "Installation: id $($item.id), account $($item.account.login), repository selection: $($item.repository_selection)"
    }
}

if (-not $Owner -and -not $ImportKeyFrom -and -not $Scaffold) {
    throw 'Give -Owner (to open pages and read App details), -ImportKeyFrom (to move a key), or -Scaffold (to write a login script).'
}
if ($Owner -and $Owner -notmatch $ownerRegex) { throw '-Owner must be a GitHub login.' }
if (($ImportKeyFrom -or $Scaffold) -and -not $KeyLocation) {
    throw 'Choose where the key lives: -KeyLocation Repo (keep it in .secrets) or User (move it to %USERPROFILE%\.factory\bot-keys).'
}

# 1. Account type and the settings pages. The account lookup is a convenience; without it, the user pages are used.
if ($Owner) {
    $isOrg = $false
    try {
        $account = Invoke-RestMethod -Uri "https://api.github.com/users/$Owner" -Headers $publicHeaders
        $isOrg = $account.type -eq 'Organization'
        Write-Host "Account: $Owner ($($account.type))"
    }
    catch { Write-Host "Account: $Owner (type not checked; the user settings pages are shown)" }

    $settings = if ($isOrg) { "https://github.com/organizations/$Owner/settings" } else { 'https://github.com/settings' }
    $pages = [ordered]@{
        'Apps owned by this account (create or open an App)' = "$settings/apps"
        'Installations (where an App is installed, and which repositories)' = "$settings/installations"
    }
    if ($AppSlug) {
        if ($AppSlug -notmatch $slugRegex) { throw '-AppSlug must be lowercase, with hyphens, and without [bot].' }
        $pages["This App's settings (App ID under About, private keys under Private keys)"] = "$settings/apps/$AppSlug"
    }
    foreach ($label in $pages.Keys) {
        Write-Host "- $label"
        Write-Host "  $($pages[$label])"
    }
    if ($OpenPages) {
        foreach ($url in $pages.Values) { Start-Process $url }
        Write-Host 'Opened the pages in your browser.'
    }

    # 2. Public App details. Private Apps are not visible here.
    if ($AppSlug) {
        try {
            $public = Invoke-RestMethod -Uri "https://api.github.com/apps/$AppSlug" -Headers $publicHeaders
            Write-Host "Public App: id $($public.id), slug $($public.slug), owner $($public.owner.login)"
        }
        catch {
            Write-Host "App '$AppSlug' is not publicly visible. A private App returns not found here. Read its App ID from its settings page (About section)."
        }
    }
}

# 3. Verify a key you point at, and list its installations. No token is minted.
if ($AppId -and $KeyPath -and -not $Scaffold) {
    if (-not (Test-Path -LiteralPath $KeyPath -PathType Leaf)) { throw 'The key file was not found at -KeyPath.' }
    if ($Repo -and -not $Owner) { throw 'Give -Owner together with -Repo.' }
    $result = Invoke-FactoryKeyCheck $AppId $KeyPath $AppSlug $Owner $Repo
    if (-not $result.Ok) { throw "Key check failed: $($result.Reason). Nothing was changed." }
    Write-FactoryInstallations $result $Repo
}
elseif ($AppId -or $KeyPath) {
    if (-not $Scaffold -and -not $RecordApp) { Write-Host 'To verify a key, give both -AppId and -KeyPath.' }
}

# 4. Move a downloaded key. Every check happens before the move.
if ($ImportKeyFrom) {
    if (-not $Role -or $Role -notmatch $roleRegex) { throw 'Give -Role in lowercase letters, digits and hyphens, for example docs.' }
    if (-not (Test-Path -LiteralPath $ImportKeyFrom -PathType Leaf)) { throw 'The downloaded key file was not found.' }
    if ((Get-Item -LiteralPath $ImportKeyFrom).Length -gt 10KB) { throw 'The file is too large to be a GitHub App key. Nothing was moved.' }
    $firstLine = Get-Content -LiteralPath $ImportKeyFrom -TotalCount 1
    if ($firstLine -notmatch '^-----BEGIN (RSA )?PRIVATE KEY-----$') { throw 'The file does not look like a PEM private key. Nothing was moved.' }
    if (-not (Test-FactoryKeyParses $ImportKeyFrom)) { throw 'The file has a PEM header, but its key does not load. Generate a new key in the App settings. Nothing was moved.' }

    $folder = Get-FactoryKeyFolder $Role $KeyLocation
    $destination = Join-Path $folder "$Role-auth-key.pem"
    if (Test-Path -LiteralPath $destination) { throw "$destination already exists. Move the old key aside first. Nothing was overwritten." }

    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    Move-Item -LiteralPath $ImportKeyFrom -Destination $destination
    # Only the current user may read the key. Inherited access is removed.
    icacls $destination /inheritance:r /grant:r "${env:USERNAME}:(R)" | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Host 'Warning: could not restrict the key permissions. Run icacls on the file by hand.' }

    Write-Host "Key moved ($KeyLocation): $((Resolve-Path -LiteralPath $destination).Path)"
    if ($KeyLocation -eq 'Repo') { Write-Host ('Check it is ignored: git check-ignore -v ' + $destination) }
}

# 4b. Record an existing App's IDs. The key must already be stored for this role, and it must belong to this App ID.
if ($RecordApp) {
    if (-not $Role -or $Role -notmatch $roleRegex) { throw 'Give -Role in lowercase letters, digits and hyphens.' }
    if (-not $Owner -or $Owner -notmatch $ownerRegex) { throw 'Give -Owner (a GitHub login).' }
    if (-not $AppId -or $AppId -notmatch '^\d+$') { throw 'Give -AppId (digits, from the App settings page, About section).' }
    if (-not $AppSlug -or $AppSlug -notmatch $slugRegex) { throw 'Give -AppSlug (lowercase slug, without [bot]).' }

    $keyHere = @(
        (Join-Path (Join-Path '.secrets' $Role) "$Role-auth-key.pem"),
        (Join-Path (Join-Path $keyRoot $Role) "$Role-auth-key.pem")
    ) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
    if (-not $keyHere) { throw "No key is stored for role '$Role'. Import the downloaded key first (-ImportKeyFrom). Nothing was recorded." }

    $check = Invoke-FactoryKeyCheck $AppId $keyHere $AppSlug $Owner ''
    if (-not $check.Ok) { throw "Key check failed: $($check.Reason). The key may belong to another App. Nothing was recorded." }

    $metaFile = Join-Path (Join-Path '.secrets' $Role) "$Role-app.json"
    $clientId = $null
    if (Test-Path -LiteralPath $metaFile -PathType Leaf) {
        $existing = Get-Content -LiteralPath $metaFile -Raw | ConvertFrom-Json
        if ([string]$existing.app_id -ne $AppId) { throw "$metaFile already records App $($existing.app_id). Move it aside first. Nothing was overwritten." }
        $clientId = $existing.client_id   # keep the client ID that New-FactoryGitHubApp recorded
    }

    # With -Repo, confirm the App is installed on that repository and keep the installation ID.
    $installationId = $null
    if ($Repo) {
        if ($Repo -notmatch '^[A-Za-z0-9._-]+$') { throw '-Repo must be the repository name, without the owner.' }
        $install = Invoke-FactoryKeyCheck $AppId $keyHere $AppSlug $Owner $Repo
        if ($install.Ok -and $install.Installations) {
            $installationId = [string]@($install.Installations)[0].id
            Write-Host "Installed on $Owner/$Repo (installation $installationId)."
        }
        else {
            Write-Host "Not installed on $Owner/$Repo yet. Install it (only that repository), then run -RecordApp -Repo again."
        }
    }

    New-Item -ItemType Directory -Path (Split-Path $metaFile) -Force | Out-Null
    [ordered]@{
        role                   = $Role
        preset                 = $Role
        owner                  = $Owner
        slug                   = $AppSlug
        app_id                 = $AppId
        client_id              = $clientId
        installation_id        = $installationId
        installed_repo         = $(if ($installationId) { $Repo } else { $null })
        source                 = 'recorded from the GitHub settings page'
        recorded_utc           = [DateTime]::UtcNow.ToString('o')
    } | ConvertTo-Json | Set-Content -LiteralPath $metaFile -Encoding UTF8
    Write-Host "Recorded App $AppSlug (ID $AppId) for role '$Role' in $metaFile. No secret was written."
    if (-not $installationId) { Write-Host 'Next: install the App on the repository, then run -RecordApp again with -Repo to confirm.' }
}

# 5. Write a filled login script from the template.
if ($Scaffold) {
    # Fill what an earlier step already saved (New-FactoryGitHubApp writes this file), so the user types less.
    $savedApp = Join-Path (Join-Path '.secrets' $Role) "$Role-app.json"
    if ($Role -and (Test-Path -LiteralPath $savedApp -PathType Leaf)) {
        $saved = Get-Content -LiteralPath $savedApp -Raw | ConvertFrom-Json
        if (-not $AppId) { $AppId = [string]$saved.app_id }
        if (-not $AppSlug) { $AppSlug = [string]$saved.slug }
    }

    $problems = @()
    if (-not $Role -or $Role -notmatch $roleRegex) { $problems += '-Role (lowercase letters, digits, hyphens)' }
    if (-not $Owner -or $Owner -notmatch $ownerRegex) { $problems += '-Owner (a GitHub login)' }
    if (-not $Repo -or $Repo -notmatch '^[A-Za-z0-9._-]+$') { $problems += '-Repo (repository name, without owner)' }
    if (-not $AppSlug -or $AppSlug -notmatch $slugRegex) { $problems += '-AppSlug (lowercase slug, without [bot])' }
    if (-not $AppId -or $AppId -notmatch '^\d+$') { $problems += '-AppId (digits, or create the App first)' }

    # Only the four permission names the policy allows, each read or write.
    $permissions = $null
    try { $permissions = $PermissionsJson | ConvertFrom-Json -AsHashtable } catch { }
    # Must be a JSON object. An array or a scalar would be written into the login script unchecked.
    if ($permissions -isnot [System.Collections.IDictionary]) { $problems += '-PermissionsJson (valid JSON object)' }
    else {
        # metadata is not requested here: GitHub grants metadata read to every App and it is read-only.
        $allowed = @('contents', 'checks', 'issues', 'pull_requests')
        foreach ($name in $permissions.Keys) {
            if ($name -notin $allowed -or $permissions[$name] -notin @('read', 'write')) {
                $problems += "-PermissionsJson ($name must be one of the allowed permissions, read or write)"
            }
        }
    }
    if ($problems.Count -gt 0) { throw ('Scaffold needs valid values for: ' + ($problems -join '; ')) }
    $canonical = $permissions | ConvertTo-Json -Compress

    $scriptFolder = Join-Path '.secrets' $Role
    $target = Join-Path $scriptFolder "$Role-auth.ps1"
    if (Test-Path -LiteralPath $target) { throw "$target already exists. Nothing was overwritten. Move it aside first." }

    # The key must exist where the script will look for it. If it is already there, check it against GitHub first.
    $folder = Get-FactoryKeyFolder $Role $KeyLocation
    $keyFile = Join-Path $folder "$Role-auth-key.pem"
    if (Test-Path -LiteralPath $keyFile -PathType Leaf) {
        $check = Invoke-FactoryKeyCheck $AppId $keyFile $AppSlug $Owner $Repo
        if (-not $check.Ok) { throw "Key check failed before writing: $($check.Reason). Nothing was written." }
        if ([string]$check.AppId -ne $AppId) { throw 'The key belongs to a different App ID. Nothing was written.' }
        $installs = @($check.Installations | Where-Object { $_.account.login -ieq $Owner })
        if (-not $InstallationId) {
            # The key reads the installation for us, so the user does not copy an ID.
            if ($installs.Count -ne 1) { throw 'Could not pick one installation for this owner. Give -InstallationId. Nothing was written.' }
            $InstallationId = [string]$installs[0].id
        }
        if (@($installs | Where-Object { [string]$_.id -eq $InstallationId }).Count -eq 0) {
            throw 'The installation ID does not match this key and owner. Nothing was written.'
        }
        Write-Host 'Key checked: App and installation match.'
    }
    else {
        Write-Host "No key at $keyFile yet. The script is written anyway; import the key next."
    }
    if (-not $InstallationId -or $InstallationId -notmatch '^\d+$') {
        throw 'Give -InstallationId, or import the key first so the installation can be found. Nothing was written.'
    }

    # Policy check: is this App a known identity in the target repository's policy?
    $policyFile = Join-Path '.factory' 'policy.yaml'
    if (Test-Path -LiteralPath $policyFile -PathType Leaf) {
        $policyText = Get-Content -LiteralPath $policyFile -Raw
        # Values may be quoted (reviewer: "name[bot]"), so strip the quotes before comparing.
        $identities = [regex]::Matches($policyText, '(?m)^\s*(developer|reviewer|decision_publisher):\s*("[^"]*"|''[^'']*''|[^\s#]+)') |
            ForEach-Object { $_.Groups[2].Value.Trim('"', "'") -replace '\[bot\]$', '' }
        if ($identities -contains $AppSlug) {
            Write-Host "Policy: $AppSlug is a listed identity in .factory/policy.yaml."
        }
        else {
            Write-Host "Policy warning: $AppSlug is not in .factory/policy.yaml identities. The owner must add it before the bot acts as an identity."
        }
    }
    else { Write-Host 'Policy: no .factory/policy.yaml here, so the policy check was skipped.' }

    # The same key root as the check above: FACTORY_BOT_KEY_ROOT when set, otherwise the default folder.
    $keyExpression = if ($KeyLocation -eq 'User') {
        "(if (`$env:FACTORY_BOT_KEY_ROOT) { Join-Path `$env:FACTORY_BOT_KEY_ROOT '$Role\$Role-auth-key.pem' } else { Join-Path `$env:USERPROFILE '.factory\bot-keys\$Role\$Role-auth-key.pem' })"
    }
    else {
        "(Join-Path `$PSScriptRoot '$Role-auth-key.pem')"
    }

    $templatePath = Join-Path $PSScriptRoot '..\templates\bot-auth-wrapper.ps1'
    $text = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $templatePath).Path)
    $text = $text.Replace("'__KEY_PATH__'", $keyExpression)
    $text = $text.Replace('__PERMISSIONS_JSON__', $canonical)
    $text = $text.Replace('__APP_ID__', $AppId).Replace('__INSTALLATION_ID__', $InstallationId)
    $text = $text.Replace('__APP_SLUG__', $AppSlug).Replace('__OWNER__', $Owner).Replace('__REPO__', $Repo)
    if ($text -match '__(APP_ID|INSTALLATION_ID|APP_SLUG|OWNER|REPO|KEY_PATH|PERMISSIONS_JSON)__') {
        throw 'A placeholder was left in the template. Nothing was written.'
    }

    New-Item -ItemType Directory -Path $scriptFolder -Force | Out-Null
    $absoluteTarget = Join-Path (Resolve-Path -LiteralPath $scriptFolder).Path "$Role-auth.ps1"
    [IO.File]::WriteAllText($absoluteTarget, $text, [Text.UTF8Encoding]::new($false))

    # The written script must parse, or it is removed.
    $parseErrors = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile($absoluteTarget, [ref]$null, [ref]$parseErrors)
    if ($parseErrors.Count -gt 0) {
        Remove-Item -LiteralPath $absoluteTarget -Force
        throw 'The generated script did not parse, so it was removed.'
    }

    # The key check above confirmed this App is installed on $Repo. Save that, so setup status does not stay open.
    if ((Test-Path -LiteralPath $savedApp -PathType Leaf) -and $keyFile -and (Test-Path -LiteralPath $keyFile -PathType Leaf)) {
        $record = Get-Content -LiteralPath $savedApp -Raw | ConvertFrom-Json
        if ([string]$record.app_id -eq $AppId -and -not $record.installation_id) {
            $record | Add-Member -NotePropertyName installation_id -NotePropertyValue $InstallationId -Force
            $record | Add-Member -NotePropertyName installed_repo -NotePropertyValue $Repo -Force
            $record | ConvertTo-Json | Set-Content -LiteralPath $savedApp -Encoding UTF8
            Write-Host "Recorded the installation (ID $InstallationId) on $Owner/$Repo in $savedApp."
        }
    }

    Write-Host "Login script written to $absoluteTarget"
    Write-Host "Permissions: $canonical"
    Write-Host "Key location ($KeyLocation): $keyExpression"
    Write-Host 'Next: import the key with -ImportKeyFrom, then log in with dot-sourcing.'
}
