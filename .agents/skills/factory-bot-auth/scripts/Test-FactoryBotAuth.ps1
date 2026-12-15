# Requires PowerShell 7.2+
# Tests for the factory-bot-auth helper, template and login script.
#
# Offline by default: no request reaches GitHub, except the public account lookup, which
# falls back cleanly when offline. Everything is written to a temporary folder, and the user's
# key folder is redirected, so no real key or repository file is touched.
#
#   .\.agents\skills\factory-bot-auth\scripts\Test-FactoryBotAuth.ps1
#   .\.agents\skills\factory-bot-auth\scripts\Test-FactoryBotAuth.ps1 -IncludeNetwork   # also runs a throwaway key against GitHub
[CmdletBinding()]
param([switch]$IncludeNetwork)

$ErrorActionPreference = 'Stop'

$scripts = $PSScriptRoot
$skill = Split-Path -Parent $scripts
$repoRoot = (Resolve-Path -LiteralPath (Join-Path $skill '..\..\..')).Path
$helper = Join-Path $scripts 'Find-FactoryAppIds.ps1'
$generic = Join-Path $scripts 'Get-FactoryBotToken.ps1'
$template = Join-Path $skill 'templates\bot-auth-wrapper.ps1'

$work = Join-Path ([IO.Path]::GetTempPath()) ('fba-test-' + [guid]::NewGuid().ToString('N'))
$repo = Join-Path $work 'repo'
New-Item -ItemType Directory -Path $repo -Force | Out-Null
# Generated login scripts find the shared token logic relative to their own folder, so the temporary repo needs its own copy.
Copy-Item -LiteralPath $skill -Destination (Join-Path $repo '.agents\skills\factory-bot-auth') -Recurse
$previousKeyRoot = $env:FACTORY_BOT_KEY_ROOT
$env:FACTORY_BOT_KEY_ROOT = Join-Path $work 'user-keys'

$script:passed = 0
$script:failed = @()

function Assert-Check([bool]$Condition, [string]$Name) {
    if ($Condition) { $script:passed++; Write-Host "PASS  $Name" }
    else { $script:failed += $Name; Write-Host "FAIL  $Name" }
}

# Runs a PowerShell script in a child process from the temporary repo folder. Returns output and exit code.
function Invoke-Child([string]$ScriptPath, [string[]]$Arguments, [string]$Location = $repo) {
    Push-Location $Location
    try {
        $output = & pwsh -NoProfile -File $ScriptPath @Arguments 2>&1 | Out-String
        [pscustomobject]@{ Output = $output; Code = $LASTEXITCODE }
    }
    finally { Pop-Location }
}

# Creates a throwaway RSA key in PEM form. The key is written to disk only, never printed.
function New-TestKey([string]$Path) {
    & pwsh -NoProfile -Command "`$r=[Security.Cryptography.RSA]::Create(2048); [IO.File]::WriteAllText('$Path', `$r.ExportRSAPrivateKeyPem()); `$r.Dispose()" | Out-Null
}

$placeholderPattern = '__(APP_ID|INSTALLATION_ID|APP_SLUG|OWNER|REPO|KEY_PATH|PERMISSIONS_JSON)__'

try {
    Write-Host '--- Parse checks'
    foreach ($file in @($helper, $generic, $template, $MyInvocation.MyCommand.Path)) {
        $errors = $null
        [void][System.Management.Automation.Language.Parser]::ParseFile($file, [ref]$null, [ref]$errors)
        Assert-Check ($errors.Count -eq 0) "parses with no errors: $(Split-Path -Leaf $file)"
    }

    Write-Host '--- Repository ignores secrets'
    git -C $repoRoot check-ignore -q '.secrets/anything/anything-auth-key.pem'
    Assert-Check ($LASTEXITCODE -eq 0) '.gitignore ignores .secrets/ keys'
    git -C $repoRoot check-ignore -q '.secrets/anything/anything-auth.ps1'
    Assert-Check ($LASTEXITCODE -eq 0) '.gitignore ignores .secrets/ login scripts'

    Write-Host '--- Template refuses to run unfilled'
    $unfilledDir = Join-Path $work 'unfilled'
    New-Item -ItemType Directory -Path $unfilledDir -Force | Out-Null
    Copy-Item -LiteralPath $template -Destination (Join-Path $unfilledDir 'docs-auth.ps1')
    $run = Invoke-Child (Join-Path $unfilledDir 'docs-auth.ps1') @() $unfilledDir
    Assert-Check ($run.Code -ne 0 -and $run.Output -match 'Fill in every') 'unfilled template stops before any GitHub call'

    Write-Host '--- Scaffold validation writes nothing on bad input'
    $bad = Invoke-Child $helper @('-Scaffold', '-Role', 'badids', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'bad-ids', '-AppId', 'abc', '-InstallationId', '1', '-KeyLocation', 'Repo')
    Assert-Check ($bad.Code -ne 0 -and $bad.Output -match '-AppId') 'non-numeric App ID is refused'
    Assert-Check (-not (Test-Path -LiteralPath (Join-Path $repo '.secrets\badids'))) 'refused scaffold writes no folder'

    $badPerm = Invoke-Child $helper @('-Scaffold', '-Role', 'badperm', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'bad-perm', '-AppId', '1', '-InstallationId', '2', '-KeyLocation', 'Repo', '-PermissionsJson', '{"administration":"write"}')
    Assert-Check ($badPerm.Code -ne 0 -and $badPerm.Output -match 'administration') 'a permission outside the allowed set is refused'

    $noLocation = Invoke-Child $helper @('-Scaffold', '-Role', 'noloc', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'no-loc', '-AppId', '1', '-InstallationId', '2')
    Assert-Check ($noLocation.Code -ne 0 -and $noLocation.Output -match 'KeyLocation') 'scaffold refuses to run without a key-location choice'

    Write-Host '--- Scaffold writes a filled script (reviewer-style, issues write)'
    $ok = Invoke-Child $helper @('-Scaffold', '-Role', 'scaftest', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'scaf-test', '-AppId', '1111111', '-InstallationId', '2222222', '-KeyLocation', 'Repo', '-PermissionsJson', '{"contents":"read","checks":"read","issues":"write","pull_requests":"read"}')
    $written = Join-Path $repo '.secrets\scaftest\scaftest-auth.ps1'
    Assert-Check ($ok.Code -eq 0 -and (Test-Path -LiteralPath $written)) 'scaffold writes .secrets\<role>\<role>-auth.ps1'
    if (Test-Path -LiteralPath $written) {
        $content = Get-Content -LiteralPath $written -Raw
        Assert-Check (-not ($content -match $placeholderPattern)) 'written script has no placeholders left'
        Assert-Check ($content -match "AppId\s+= '1111111'") 'App ID is filled in'
        Assert-Check ($content -match 'issues\":\"write') 'issues write is in the permissions'
        Assert-Check ($content -match 'scaftest-auth-key\.pem') 'key path sits beside the script'
        $errors = $null
        [void][System.Management.Automation.Language.Parser]::ParseFile($written, [ref]$null, [ref]$errors)
        Assert-Check ($errors.Count -eq 0) 'written script parses'
    }

    Write-Host '--- Scaffold refuses to overwrite'
    $again = Invoke-Child $helper @('-Scaffold', '-Role', 'scaftest', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'scaf-test', '-AppId', '1111111', '-InstallationId', '2222222', '-KeyLocation', 'Repo')
    Assert-Check ($again.Code -ne 0 -and $again.Output -match 'Nothing was overwritten') 'existing login script is not overwritten'

    Write-Host '--- Key location: User writes an absolute key path'
    $userScaffold = Invoke-Child $helper @('-Scaffold', '-Role', 'usertest', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'user-test', '-AppId', '3333333', '-InstallationId', '4444444', '-KeyLocation', 'User')
    $userScript = Join-Path $repo '.secrets\usertest\usertest-auth.ps1'
    Assert-Check ($userScaffold.Code -eq 0 -and (Get-Content -LiteralPath $userScript -Raw) -match 'bot-keys\\usertest') 'User location points the script at the user key folder'

    Write-Host '--- Key check runs before a scaffold when a key exists (offline: must refuse)'
    $checkRole = Join-Path $repo '.secrets\chk'
    New-Item -ItemType Directory -Path $checkRole -Force | Out-Null
    New-TestKey (Join-Path $checkRole 'chk-auth-key.pem')
    $chk = Invoke-Child $helper @('-Scaffold', '-Role', 'chk', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'chk-app', '-AppId', '5555555', '-InstallationId', '6666666', '-KeyLocation', 'Repo')
    Assert-Check ($chk.Code -ne 0 -and $chk.Output -match 'Key check failed before writing') 'a key that GitHub rejects blocks the scaffold'
    Assert-Check (-not (Test-Path -LiteralPath (Join-Path $repo '.secrets\chk\chk-auth.ps1'))) 'blocked scaffold writes no script'

    Write-Host '--- Policy check'
    $policyRepo = Join-Path $work 'policy-repo'
    New-Item -ItemType Directory -Path (Join-Path $policyRepo '.factory') -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $policyRepo '.factory\policy.yaml') -Value @(
        'identities:',
        '  developer: GITHUB-LOGIN',
        '  reviewer: "factory-reviewer-idorgham[bot]"   # posts the evidence record',
        '  decision_publisher: decision-app',
        '  approval_review: false'
    )
    $listed = Invoke-Child $helper @('-Scaffold', '-Role', 'pola', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'factory-reviewer-idorgham', '-AppId', '7777777', '-InstallationId', '8888888', '-KeyLocation', 'Repo') $policyRepo
    Assert-Check ($listed.Output -match 'is a listed identity') 'an App listed in the policy is recognised'
    $unlisted = Invoke-Child $helper @('-Scaffold', '-Role', 'polb', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'unlisted-app', '-AppId', '9999999', '-InstallationId', '1212121', '-KeyLocation', 'Repo') $policyRepo
    Assert-Check ($unlisted.Output -match 'not in .factory/policy.yaml') 'an App missing from the policy gets a warning'

    Write-Host '--- Import: refusals move nothing'
    $notPem = Join-Path $work 'not-a-key.pem'
    Set-Content -LiteralPath $notPem -Value 'hello'
    $imp1 = Invoke-Child $helper @('-ImportKeyFrom', $notPem, '-Role', 'impbad', '-KeyLocation', 'Repo')
    Assert-Check ($imp1.Code -ne 0 -and (Test-Path -LiteralPath $notPem)) 'non-PEM file is refused and left in place'

    $garbage = Join-Path $work 'garbage.pem'
    Set-Content -LiteralPath $garbage -Value @('-----BEGIN RSA PRIVATE KEY-----', 'AAAA', '-----END RSA PRIVATE KEY-----')
    $imp2 = Invoke-Child $helper @('-ImportKeyFrom', $garbage, '-Role', 'impbad2', '-KeyLocation', 'Repo')
    Assert-Check ($imp2.Code -ne 0 -and (Test-Path -LiteralPath $garbage)) 'PEM header with an unloadable key is refused'

    $noChoice = Invoke-Child $helper @('-ImportKeyFrom', $garbage, '-Role', 'impbad3')
    Assert-Check ($noChoice.Code -ne 0 -and $noChoice.Output -match 'KeyLocation') 'import refuses without a key-location choice'

    Write-Host '--- Import: a valid key moves to the chosen location'
    $validKey = Join-Path $work 'valid.pem'
    New-TestKey $validKey
    $imp3 = Invoke-Child $helper @('-ImportKeyFrom', $validKey, '-Role', 'impgood', '-KeyLocation', 'Repo')
    $repoKey = Join-Path $repo '.secrets\impgood\impgood-auth-key.pem'
    Assert-Check ($imp3.Code -eq 0 -and (Test-Path -LiteralPath $repoKey) -and -not (Test-Path -LiteralPath $validKey)) 'Repo choice moves the key into .secrets\<role>\'
    $imp4 = Invoke-Child $helper @('-ImportKeyFrom', $validKey, '-Role', 'impgood', '-KeyLocation', 'Repo')
    Assert-Check ($imp4.Code -ne 0) 'import never overwrites an existing key'

    $secondKey = Join-Path $work 'second.pem'
    New-TestKey $secondKey
    $imp5 = Invoke-Child $helper @('-ImportKeyFrom', $secondKey, '-Role', 'impuser', '-KeyLocation', 'User')
    $userKey = Join-Path $env:FACTORY_BOT_KEY_ROOT 'impuser\impuser-auth-key.pem'
    Assert-Check ($imp5.Code -eq 0 -and (Test-Path -LiteralPath $userKey)) 'User choice moves the key into the user key folder'

    Write-Host '--- Generated script without a key stops at the input check'
    $noKey = Invoke-Child (Join-Path $repo '.secrets\scaftest\scaftest-auth.ps1') @()
    Assert-Check ($noKey.Output -match 'checking inputs') 'login stops before any GitHub call when the key is missing'

    Write-Host '--- Scaffold reads saved App metadata and finds the installation from the key'
    $metaRole = Join-Path $repo '.secrets\metaread'
    New-Item -ItemType Directory -Path $metaRole -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $metaRole 'metaread-app.json') -Value '{"app_id":"4242","slug":"meta-app"}'
    $noInstallNoKey = Invoke-Child $helper @('-Scaffold', '-Role', 'metaread', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-KeyLocation', 'Repo')
    Assert-Check ($noInstallNoKey.Code -ne 0 -and $noInstallNoKey.Output -match 'InstallationId') 'scaffold without an installation ID and without a key is refused'
    $fromMeta = Invoke-Child $helper @('-Scaffold', '-Role', 'metaread', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-InstallationId', '1212', '-KeyLocation', 'Repo')
    $metaScript = Join-Path $metaRole 'metaread-auth.ps1'
    Assert-Check ($fromMeta.Code -eq 0 -and (Get-Content -LiteralPath $metaScript -Raw) -match "AppId\s+= '4242'") 'App ID comes from the saved metadata'
    Assert-Check ($fromMeta.Code -eq 0 -and (Get-Content -LiteralPath $metaScript -Raw) -match "AppSlug\s+= 'meta-app'") 'App slug comes from the saved metadata'

    Write-Host '--- One-click App creation: local listener only (no real code is exchanged)'
    # An ephemeral loopback port, so parallel runs or another local process cannot take it.
    $portProbe = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $portProbe.Start()
    $port = ([System.Net.IPEndPoint]$portProbe.LocalEndpoint).Port
    $portProbe.Stop()
    $createScript = Join-Path $scripts 'New-FactoryGitHubApp.ps1'
    $createDir = Join-Path $work 'create'
    New-Item -ItemType Directory -Path $createDir -Force | Out-Null
    $childOut = Join-Path $createDir 'child-out.txt'
    $childErr = Join-Path $createDir 'child-err.txt'
    # Start-Process does not quote array items, and this path contains spaces, so the script path is quoted here.
    $childArgs = "-NoProfile -File `"$createScript`" -Preset reviewer -Owner iDorgham -AccountType User -KeyLocation Repo -Port $port -NoBrowser -TimeoutSeconds 90"
    $proc = Start-Process pwsh -ArgumentList $childArgs -WorkingDirectory $createDir -PassThru -WindowStyle Hidden -RedirectStandardOutput $childOut -RedirectStandardError $childErr
    $page = $null
    for ($i = 0; $i -lt 60 -and -not $page; $i++) {
        try { $page = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 "http://localhost:$port/start").Content }
        catch { Start-Sleep -Milliseconds 250 }
    }
    Assert-Check ($null -ne $page -and $page -match 'name="manifest"') 'start page serves the manifest form'
    if ($null -eq $page) {
        # Show why the listener did not answer, without printing anything secret.
        Write-Host ('  child exited: ' + $proc.HasExited + ' code: ' + $proc.ExitCode)
        foreach ($log in @($childErr, $childOut)) {
            $text = if (Test-Path -LiteralPath $log) { [string](Get-Content -LiteralPath $log -Raw) } else { '' }
            $text = ($text -replace '\s+', ' ').Trim()
            if ($text) { Write-Host ('  ' + (Split-Path -Leaf $log) + ': ' + $text.Substring(0, [Math]::Min(300, $text.Length))) }
        }
    }
    if ($page) {
        Assert-Check ($page -match 'issues' -and $page -match 'pull_requests') 'manifest requests the reviewer permissions'
        Assert-Check ($page -match 'https://github\.com/settings/apps/new\?state=') 'form posts to GitHub for a personal account'
        $state = [regex]::Match($page, 'state=([a-f0-9]{32})').Groups[1].Value

        # A caller on the network with a forged Host header must not get the page.
        $lanAddress = try { (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' } | Select-Object -First 1).IPAddress } catch { $null }
        if ($lanAddress -and (Get-Command curl.exe -ErrorAction SilentlyContinue)) {
            $lanCode = & curl.exe -s -o NUL -w '%{http_code}' --max-time 5 -H "Host: localhost:$port" "http://${lanAddress}:$port/start"
            Assert-Check ($lanCode -ne '200') 'a request from another address with a forged Host header gets no page'
        }
        else { Write-Host 'SKIP  no network address to test a request from another machine' }

        try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 "http://localhost:$port/callback?code=abc123&state=WRONG" | Out-Null; $wrongState = 'accepted' }
        catch { $wrongState = 'refused' }
        Assert-Check ($wrongState -eq 'refused') 'a callback with the wrong state is refused'
        try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 45 "http://localhost:$port/callback?code=fakecode123&state=$state" | Out-Null } catch { }
    }
    if (-not $proc.WaitForExit(60000)) { Stop-Process -Id $proc.Id -Force }
    Assert-Check ($proc.ExitCode -ne 0) 'a code GitHub does not accept ends the run with an error'
    Assert-Check (-not (Test-Path -LiteralPath (Join-Path $createDir '.secrets\reviewer\reviewer-auth-key.pem'))) 'no key is written when the conversion fails'
    Assert-Check (-not (Test-Path -LiteralPath (Join-Path $createDir '.secrets\reviewer\reviewer-app.json'))) 'no metadata is written when the conversion fails'

    Write-Host '--- Decision secrets: a dry run changes nothing'
    $dryKey = Join-Path $work 'dry.pem'
    New-TestKey $dryKey
    $dry = & pwsh -NoProfile -File (Join-Path $scripts 'Set-FactoryDecisionSecrets.ps1') -Repo 'example/no-such-repo' -ClientId 'Iv1dryrun' -KeyPath $dryKey -WhatIf 2>&1 | Out-String
    Assert-Check ($dry -match 'What if') 'dry run describes the changes it would make'
    $badKey = Invoke-Child (Join-Path $scripts 'Set-FactoryDecisionSecrets.ps1') @('-Repo', 'example/x', '-ClientId', 'Iv1', '-KeyPath', (Join-Path $work 'missing.pem'), '-WhatIf')
    Assert-Check ($badKey.Code -ne 0) 'a missing key file is refused before any GitHub call'

    Write-Host '--- Login failure says why (GitHub replies are faked: nothing is sent)'
    $fakeKey = Join-Path $work 'fake.pem'
    New-TestKey $fakeKey
    $fake = Join-Path $work 'fake-login.ps1'
    Set-Content -LiteralPath $fake -Value @'
param($Helper, $Key, $Issues)
function Invoke-RestMethod {
    param($Method, $Uri, $Headers, $ContentType, $Body)
    if ($Uri -like '*/app') { return [pscustomobject]@{ id = '1'; slug = 'fake-bot' } }
    if ($Uri -like '*/app/installations/2') {
        return [pscustomobject]@{ app_id = '1'; account = [pscustomobject]@{ login = 'o' }; suspended_at = $null
            permissions = [pscustomobject]@{ contents = 'read'; issues = $Issues } }
    }
    throw 'token request refused'
}
. $Helper -AppId 1 -InstallationId 2 -AppSlug fake-bot -Owner o -Repo r -KeyPath $Key -PermissionsJson '{"contents":"read","issues":"write"}'
'@
    $short = Invoke-Child $fake @($generic, $fakeKey, 'read')
    Assert-Check ($short.Code -ne 0 -and $short.Output -match 'issues\s+\(needs\s+write,\s+has\s+read\)') 'login names the missing permission'
    $enough = Invoke-Child $fake @($generic, $fakeKey, 'write')
    Assert-Check ($enough.Code -ne 0 -and $enough.Output -match 'requesting the installation') 'login asks for a token when the permissions are there'

    Write-Host '--- Status: runs read-only and names the missing pieces'
    $statusDir = Join-Path $work 'status'
    New-Item -ItemType Directory -Path (Join-Path $statusDir '.factory') -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $statusDir '.factory\policy.yaml') -Value @('mode: report-only', 'identities:', '  reviewer: "factory-reviewer-idorgham[bot]"', '  decision_publisher: "factory-decision-idorgham"')
    $status = Invoke-Child (Join-Path $scripts 'Get-FactorySetupStatus.ps1') @('-Repo', 'example/no-such-repo') $statusDir
    Assert-Check ($status.Output -match 'reviewer App \(factory-reviewer-idorgham\)') 'status names the reviewer App from the policy'
    Assert-Check ($status.Output -match 'decision App \(factory-decision-idorgham\)') 'status names the decision App from the policy'
    Assert-Check ($status.Output -notmatch 'BEGIN') 'status prints no key material'

    # The status reads the installation from a recorded App, offline.
    # Its own folder, so the other status checks keep their own state. The policy names the reviewer.
    $installDir = Join-Path $work 'install'
    New-Item -ItemType Directory -Path (Join-Path $installDir '.factory') -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $statusDir '.factory\policy.yaml') -Destination (Join-Path $installDir '.factory\policy.yaml')
    New-Item -ItemType Directory -Path (Join-Path $installDir '.secrets\reviewer') -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $installDir '.secrets\reviewer\reviewer-app.json') -Value '{"role":"reviewer","owner":"example","app_id":"42","slug":"factory-reviewer-idorgham","installation_id":"77","installed_repo":"example-repo"}'
    $installStatus = Invoke-Child (Join-Path $scripts 'Get-FactorySetupStatus.ps1') @('-Repo', 'example/example-repo', '-Json') $installDir
    Assert-Check ($installStatus.Output -match 'installed on example-repo') 'status reads an installed App from its record (offline)'

    # -RecordApp refuses without a stored key, and writes nothing.
    $record = Invoke-Child (Join-Path $scripts 'Find-FactoryAppIds.ps1') @('-RecordApp', '-Role', 'nokey', '-Owner', 'example', '-AppId', '1', '-AppSlug', 'example-bot') $statusDir
    Assert-Check ($record.Output -match 'No key is stored') 'record refuses when no key is stored'
    Assert-Check (-not (Test-Path -LiteralPath (Join-Path $statusDir '.secrets\nokey\nokey-app.json'))) 'record writes no metadata without a key'

    # The -Json contract: onboarding, review and setup read these fields.
    $statusJson = Invoke-Child (Join-Path $scripts 'Get-FactorySetupStatus.ps1') @('-Repo', 'example/no-such-repo', '-Json') $statusDir
    $parsed = $null
    try { $parsed = @($statusJson.Output | Out-String | ConvertFrom-Json) } catch { $parsed = $null }
    Assert-Check ($null -ne $parsed -and $parsed.Count -gt 0) 'status -Json parses to a list of rows'
    $fieldsOk = $parsed -and (@($parsed | Where-Object { $null -eq $_.item -or $null -eq $_.state -or $_.done -isnot [bool] }).Count -eq 0)
    Assert-Check $fieldsOk 'every -Json row has item, state and a boolean done'
    Assert-Check ($statusJson.Output -notmatch 'Factory setup status for') 'status -Json prints no text header'
    Assert-Check (@($parsed | Where-Object { $_.item -like 'reviewer App*' -and $_.done -eq $false }).Count -eq 1) 'status -Json marks the missing reviewer App as not done'

    if ($IncludeNetwork) {
        Write-Host '--- Network: a throwaway key reaches GitHub and fails at the App identity step'
        $netRole = Join-Path $repo '.secrets\nettest'
        New-Item -ItemType Directory -Path $netRole -Force | Out-Null
        # Scaffold first: without a key in place the script is written, so the login script must exist.
        $net = Invoke-Child $helper @('-Scaffold', '-Role', 'nettest', '-Owner', 'iDorgham', '-Repo', 'Software-Factory', '-AppSlug', 'net-test', '-AppId', '1', '-InstallationId', '2', '-KeyLocation', 'Repo')
        $netScript = Join-Path $netRole 'nettest-auth.ps1'
        Assert-Check ($net.Code -eq 0 -and (Test-Path -LiteralPath $netScript -PathType Leaf)) 'scaffold writes the login script before the key is in place'
        New-TestKey (Join-Path $netRole 'nettest-auth-key.pem')
        $netLogin = Invoke-Child $netScript @()
        Assert-Check ($netLogin.Code -ne 0 -and $netLogin.Output -match 'verifying the App identity') 'login reaches the App identity step with a wrong key'
    }
}
finally {
    # Everything the tests wrote lives under $work, so removing it leaves the real repository untouched.
    $env:FACTORY_BOT_KEY_ROOT = $previousKeyRoot
    Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host ''
Write-Host "Passed: $script:passed   Failed: $($script:failed.Count)"
if ($script:failed.Count -gt 0) {
    $script:failed | ForEach-Object { Write-Host "  failed: $_" }
    exit 1
}
exit 0
