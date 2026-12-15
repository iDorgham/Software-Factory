# Requires PowerShell 7.2+
# Mints a short-lived GitHub App installation token for ONE repository and sets
# GH_TOKEN in the current PowerShell session. Prints no token and posts nothing.
#
# Run it in the same window with dot-sourcing so GH_TOKEN stays in that session:
#   . .\.agents\skills\factory-bot-auth\scripts\Get-FactoryBotToken.ps1 `
#       -AppId 123 -InstallationId 456 -AppSlug my-bot -Owner my-org -Repo my-repo `
#       -KeyPath .\.secrets\docs\docs-auth-key.pem
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$AppId,
    [Parameter(Mandatory)][string]$InstallationId,
    [Parameter(Mandatory)][string]$AppSlug,
    [Parameter(Mandatory)][string]$Owner,
    [Parameter(Mandatory)][string]$Repo,
    [Parameter(Mandatory)][string]$KeyPath,
    # Least privilege by default. Request write scopes only for the task at hand.
    [string]$PermissionsJson = '{"contents":"read","checks":"read","pull_requests":"read"}'
)

$ErrorActionPreference = 'Stop'

function ConvertTo-FactoryB64Url([byte[]]$Bytes) {
    [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}

$stage = 'checking inputs'
$rsa = $null
$pem = $null
$jwt = $null
$tokenResponse = $null
# A plain-words reason shown with a failure. It never holds a token, key or header.
$hint = ''
try {
    if (-not (Test-Path -LiteralPath $KeyPath -PathType Leaf)) {
        throw 'The private-key file was not found.'
    }

    $stage = 'signing the App authentication request'
    $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $header = ConvertTo-FactoryB64Url ([Text.Encoding]::UTF8.GetBytes((@{ alg = 'RS256'; typ = 'JWT' } | ConvertTo-Json -Compress)))
    $payload = ConvertTo-FactoryB64Url ([Text.Encoding]::UTF8.GetBytes((@{ iat = $now - 60; exp = $now + 540; iss = $AppId } | ConvertTo-Json -Compress)))
    $unsigned = "$header.$payload"

    $rsa = [Security.Cryptography.RSA]::Create()
    $pem = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $KeyPath).Path)
    $rsa.ImportFromPem($pem)
    $signature = $rsa.SignData(
        [Text.Encoding]::UTF8.GetBytes($unsigned),
        [Security.Cryptography.HashAlgorithmName]::SHA256,
        [Security.Cryptography.RSASignaturePadding]::Pkcs1
    )
    $jwt = "$unsigned." + (ConvertTo-FactoryB64Url $signature)

    $appHeaders = @{
        Authorization = "Bearer $jwt"
        Accept = 'application/vnd.github+json'
        'X-GitHub-Api-Version' = '2022-11-28'
        'User-Agent' = 'factory-bot-auth'
    }

    $stage = 'verifying the App identity'
    $app = Invoke-RestMethod -Uri 'https://api.github.com/app' -Headers $appHeaders
    if ([string]$app.id -ne $AppId -or $app.slug -cne $AppSlug) {
        throw 'App identity mismatch.'
    }

    $stage = 'verifying the installation'
    $installation = Invoke-RestMethod -Uri "https://api.github.com/app/installations/$InstallationId" -Headers $appHeaders
    if ([string]$installation.app_id -ne $AppId -or $installation.account.login -ine $Owner -or $null -ne $installation.suspended_at) {
        throw 'Installation mismatch or suspension.'
    }

    $requested = $PermissionsJson | ConvertFrom-Json -AsHashtable
    if ($null -ne $installation.permissions) {
        $stage = 'checking the permissions'
        $rank = @{ read = 1; write = 2; admin = 3 }
        $missing = @(foreach ($name in $requested.Keys | Sort-Object) {
            $granted = [string]$installation.permissions.$name
            if ([int]$rank[$granted] -lt [int]$rank[[string]$requested[$name]]) {
                $has = if ($granted) { $granted } else { 'no access' }
                "$name (needs $($requested[$name]), has $has)"
            }
        })
        if ($missing.Count -gt 0) {
            $hint = " The bot is missing permissions: $($missing -join ', '). The owner adds them at https://github.com/settings/apps/$AppSlug/permissions, saves, then accepts them at https://github.com/settings/installations/$InstallationId."
            throw 'Missing permissions.'
        }
    }

    $stage = 'requesting the installation token'
    $body = @{
        repositories = @($Repo)
        permissions = $requested
    } | ConvertTo-Json -Depth 4 -Compress
    $tokenResponse = Invoke-RestMethod -Method Post `
        -Uri "https://api.github.com/app/installations/$InstallationId/access_tokens" `
        -Headers $appHeaders -ContentType 'application/json' -Body $body
    if ([string]::IsNullOrWhiteSpace($tokenResponse.token)) {
        throw 'GitHub returned no token.'
    }

    $stage = 'verifying repository scope'
    $tokenHeaders = @{
        Authorization = "Bearer $($tokenResponse.token)"
        Accept = 'application/vnd.github+json'
        'X-GitHub-Api-Version' = '2022-11-28'
        'User-Agent' = 'factory-bot-auth'
    }
    $access = Invoke-RestMethod -Uri 'https://api.github.com/installation/repositories?per_page=100' -Headers $tokenHeaders
    if ($access.total_count -ne 1 -or @($access.repositories)[0].full_name -ine "$Owner/$Repo") {
        throw 'Unexpected repository scope.'
    }

    # Assign only after every check has passed.
    $env:GH_TOKEN = $tokenResponse.token
    Write-Host "Authenticated as $AppSlug[bot] for $Owner/$Repo"
    Write-Host "Expires: $($tokenResponse.expires_at)"
    Write-Host 'GH_TOKEN is set in this PowerShell session only. Nothing was posted.'
}
catch {
    # A failed login must not leave an earlier bot identity active.
    Remove-Item Env:GH_TOKEN -ErrorAction SilentlyContinue
    # Do not echo credential-bearing objects. Only GitHub's status number and short message are safe to show.
    $status = [int]$_.Exception.Response.StatusCode
    if (-not $hint -and $status) {
        $said = try { [string]($_.ErrorDetails.Message | ConvertFrom-Json).message } catch { '' }
        $hint = " GitHub answered $status. $said".TrimEnd()
    }
    throw "Bot authentication failed while $stage. No token was assigned, and any earlier GH_TOKEN was cleared.$hint"
}
finally {
    if ($null -ne $rsa) { $rsa.Dispose() }
    $pem = $null
    $jwt = $null
    $tokenResponse = $null
    # Dot-sourcing keeps variables in the caller's scope; drop credential-bearing headers.
    $appHeaders = $null
    $tokenHeaders = $null
}
