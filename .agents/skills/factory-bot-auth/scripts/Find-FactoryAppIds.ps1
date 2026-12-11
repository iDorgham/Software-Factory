# Requires PowerShell 7.2+
# Helps set up a GitHub App bot: opens the right GitHub settings pages, reads the
# App's public details, verifies a private key against its App ID, lists the
# installation IDs, and moves a downloaded key into .secrets/<role>/.
#
# Read-only with respect to GitHub: it mints no token, posts nothing and never
# prints the key. Run from the repository root.
#
# Open the pages for a user- or organization-owned App:
#   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Owner iDorgham -AppSlug factory-reviewer-idorgham -OpenPages
#
# Verify the App ID and key, and get the installation ID for one repository:
#   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Owner iDorgham -Repo Software-Factory -AppSlug factory-reviewer-idorgham -AppId 6155654 -KeyPath .\.secrets\reviewer\reviewer-auth-key.pem
#
# Move the key you downloaded from GitHub into the bot's folder (renamed, checked):
#   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -ImportKeyFrom "$HOME\Downloads\factory-x.2026-12-11.private-key.pem" -Role docs
#
# Write a filled bot login script for a role (no key needed, no GitHub calls beyond the account lookup):
#   .\.agents\skills\factory-bot-auth\scripts\Find-FactoryAppIds.ps1 -Scaffold -Role docs -Owner iDorgham -Repo Software-Factory -AppSlug factory-docs-idorgham -AppId 1234567 -InstallationId 7654321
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
    [switch]$Scaffold
)

$ErrorActionPreference = 'Stop'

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

$publicHeaders = @{
    Accept = 'application/vnd.github+json'
    'X-GitHub-Api-Version' = '2022-11-28'
    'User-Agent' = 'factory-bot-auth'
}

if (-not $Owner -and -not $ImportKeyFrom) {
    throw 'Give -Owner (the user or organization that owns the App), or -ImportKeyFrom to move a key.'
}
if ($Scaffold) {
    # Check every value before anything is written, so a typo cannot reach a login script.
    $problems = @()
    if (-not $Role -or $Role -notmatch '^[a-z0-9]+(-[a-z0-9]+)*$') { $problems += '-Role (lowercase letters, digits, hyphens)' }
    if (-not $Owner -or $Owner -notmatch '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$') { $problems += '-Owner (a GitHub login)' }
    if (-not $Repo -or $Repo -notmatch '^[A-Za-z0-9._-]+$') { $problems += '-Repo (repository name, without owner)' }
    if (-not $AppSlug -or $AppSlug -notmatch '^[a-z0-9]+(-[a-z0-9]+)*$') { $problems += '-AppSlug (lowercase slug, without [bot])' }
    if (-not $AppId -or $AppId -notmatch '^\d+$') { $problems += '-AppId (digits)' }
    if (-not $InstallationId -or $InstallationId -notmatch '^\d+$') { $problems += '-InstallationId (digits)' }
    if ($problems.Count -gt 0) { throw ('Scaffold needs valid values for: ' + ($problems -join '; ')) }
}

# 1. Account type and the settings pages to use.
if ($Owner) {
    $account = Invoke-RestMethod -Uri "https://api.github.com/users/$Owner" -Headers $publicHeaders
    $isOrg = $account.type -eq 'Organization'
    $settings = if ($isOrg) { "https://github.com/organizations/$Owner/settings" } else { 'https://github.com/settings' }
    Write-Host "Account: $Owner ($($account.type))"

    $pages = [ordered]@{
        'Apps owned by this account (create or open an App)' = "$settings/apps"
        'Installations (where an App is installed, and which repositories)' = "$settings/installations"
    }
    if ($AppSlug) {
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

# 3. Verify a key against its App ID, then list installation IDs. No token is minted.
if ($AppId -and $KeyPath) {
    if (-not (Test-Path -LiteralPath $KeyPath -PathType Leaf)) { throw 'The key file was not found at -KeyPath.' }
    try {
        $jwt = New-FactoryAppJwt $AppId $KeyPath
        $headers = @{
            Authorization = "Bearer $jwt"
            Accept = 'application/vnd.github+json'
            'X-GitHub-Api-Version' = '2022-11-28'
            'User-Agent' = 'factory-bot-auth'
        }
        $app = Invoke-RestMethod -Uri 'https://api.github.com/app' -Headers $headers
        Write-Host "Key verified for App: id $($app.id), slug $($app.slug), owner $($app.owner.login)"
        if ($AppSlug -and $app.slug -cne $AppSlug) {
            throw 'Slug mismatch: this key belongs to a different App.'
        }

        if ($Repo) {
            $installation = Invoke-RestMethod -Uri "https://api.github.com/repos/$Owner/$Repo/installation" -Headers $headers
            Write-Host "Installation for $Owner/${Repo}: id $($installation.id), account $($installation.account.login), repository selection: $($installation.repository_selection)"
        }
        else {
            $all = Invoke-RestMethod -Uri 'https://api.github.com/app/installations?per_page=100' -Headers $headers
            if (@($all).Count -eq 0) { Write-Host 'This App has no installations yet. Install it on a repository first.' }
            foreach ($item in @($all)) {
                Write-Host "Installation: id $($item.id), account $($item.account.login), repository selection: $($item.repository_selection)"
            }
        }
    }
    catch {
        # Do not echo HTTP details or key material.
        throw 'Could not verify the key against this App ID. Check the App ID, the key file, and the App slug, then try again.'
    }
}
elseif ($KeyPath -or $AppId) {
    Write-Host 'To verify a key, give both -AppId and -KeyPath.'
}

# 4. Move a downloaded key into the bot's folder. The contents are never printed.
if ($ImportKeyFrom) {
    if (-not $Role -or $Role -notmatch '^[a-z0-9]+(-[a-z0-9]+)*$') {
        throw 'Give -Role in lowercase letters, digits and hyphens, for example docs.'
    }
    if (-not (Test-Path -LiteralPath $ImportKeyFrom -PathType Leaf)) { throw 'The downloaded key file was not found.' }
    $firstLine = Get-Content -LiteralPath $ImportKeyFrom -TotalCount 1
    if ($firstLine -notmatch '^-----BEGIN (RSA )?PRIVATE KEY-----$') {
        throw 'The file does not look like a PEM private key. Nothing was moved.'
    }
    $folder = Join-Path '.secrets' $Role
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    $destination = Join-Path $folder "$Role-auth-key.pem"
    if (Test-Path -LiteralPath $destination) {
        throw "$destination already exists. Move the old key aside first. Nothing was overwritten."
    }
    Move-Item -LiteralPath $ImportKeyFrom -Destination $destination
    Write-Host "Key moved to $destination"
    Write-Host ('Check it is ignored: git check-ignore -v ' + $destination)
}

# 5. Write a filled login script from the template. The role comes from the file name, so only five values are filled.
if ($Scaffold) {
    $template = Join-Path $PSScriptRoot '..\templates\bot-auth-wrapper.ps1'
    $folder = Join-Path '.secrets' $Role
    $target = Join-Path $folder "$Role-auth.ps1"
    if (Test-Path -LiteralPath $target) {
        throw "$target already exists. Nothing was overwritten. Move it aside first."
    }
    $text = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $template).Path)
    $values = [ordered]@{
        '__APP_ID__'          = $AppId
        '__INSTALLATION_ID__' = $InstallationId
        '__APP_SLUG__'        = $AppSlug
        '__OWNER__'           = $Owner
        '__REPO__'            = $Repo
    }
    foreach ($key in $values.Keys) { $text = $text.Replace($key, $values[$key]) }
    # Only the five placeholders this scaffold fills. The template's own guard text mentions __PLACEHOLDER__ on purpose.
    if ($text -match '__(APP_ID|INSTALLATION_ID|APP_SLUG|OWNER|REPO)__') { throw 'A placeholder was left in the template. Nothing was written.' }

    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    [IO.File]::WriteAllText((Join-Path (Resolve-Path -LiteralPath $folder).Path "$Role-auth.ps1"), $text, [Text.UTF8Encoding]::new($false))
    Write-Host "Login script written to $target"
    Write-Host 'Next: move the key in with -ImportKeyFrom, then run the script with dot-sourcing.'
}
