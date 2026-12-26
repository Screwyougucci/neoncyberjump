$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path $PSScriptRoot).Path
$Node = Get-Command node -ErrorAction SilentlyContinue
$Git = Get-Command git -ErrorAction SilentlyContinue
if (-not $Node) { throw "Node.js is required. Install Node.js 20 or newer, then run this script again." }
if (-not $Git) { throw "Git for Windows is required to download the game files." }

$AssetRoot = Join-Path $env:LOCALAPPDATA "hypackellite.github.io"
$SampleGame = "files\drive-mad\index.html"
if (-not (Test-Path (Join-Path $AssetRoot $SampleGame))) {
    $PackagesRoot = Join-Path $env:LOCALAPPDATA "Packages"
    if (Test-Path $PackagesRoot) {
        $ExistingCache = Get-ChildItem -LiteralPath $PackagesRoot -Directory -Filter "OpenAI.Codex_*" |
            ForEach-Object { Join-Path $_.FullName "LocalCache\Local\hypackellite.github.io" } |
            Where-Object { Test-Path (Join-Path $_ $SampleGame) } |
            Select-Object -First 1
        if ($ExistingCache) { $AssetRoot = $ExistingCache }
    }
}
$FilesRoot = Join-Path $AssetRoot "files"
if (-not (Test-Path (Join-Path $AssetRoot ".git"))) {
    if (Test-Path $AssetRoot) {
        throw "The asset folder exists but is not a Git checkout: $AssetRoot"
    }
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $AssetRoot) | Out-Null
    Write-Host "Downloading the Hypackel game files (about 2.9 GB, first run only)..."
    & $Git.Source clone --depth 1 --filter=blob:none --sparse "https://github.com/hypackellite/hypackellite.github.io.git" $AssetRoot
    if ($LASTEXITCODE -ne 0) { throw "The Hypackel download failed." }
}

& $Git.Source -c "safe.directory=$AssetRoot" -C $AssetRoot sparse-checkout set files
if ($LASTEXITCODE -ne 0) { throw "Could not prepare the local game files." }
if (-not (Test-Path $FilesRoot)) { throw "The local files/ folder was not created." }

$ServerScript = Join-Path $ProjectRoot "tools\static-server.mjs"
$SiteArgs = '"{0}" "{1}" 8787' -f $ServerScript, $ProjectRoot
$GamesArgs = '"{0}" "{1}" 8788' -f $ServerScript, $AssetRoot
$SiteServer = Start-Process -FilePath $Node.Source -ArgumentList $SiteArgs -PassThru -WindowStyle Hidden
$GamesServer = Start-Process -FilePath $Node.Source -ArgumentList $GamesArgs -PassThru -WindowStyle Hidden

Start-Sleep -Seconds 2
if ($SiteServer.HasExited -or $GamesServer.HasExited) {
    if (-not $SiteServer.HasExited) { Stop-Process -Id $SiteServer.Id -Force }
    if (-not $GamesServer.HasExited) { Stop-Process -Id $GamesServer.Id -Force }
    throw "A local server could not start. Check whether ports 8787 or 8788 are already in use."
}

$PidFile = Join-Path $ProjectRoot ".gc-local-server-pids.json"
@{ Site = $SiteServer.Id; Games = $GamesServer.Id } |
    ConvertTo-Json |
    Set-Content -LiteralPath $PidFile -Encoding ascii

Start-Process "http://127.0.0.1:8787"
Write-Host "GC is running at http://127.0.0.1:8787"
Write-Host "Hypackel game files are being served locally from port 8788."
Write-Host "To stop both servers, run .\stop-local.ps1"
