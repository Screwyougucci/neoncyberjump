$ErrorActionPreference = "Stop"
$PidFile = Join-Path $PSScriptRoot ".gc-local-server-pids.json"
if (-not (Test-Path $PidFile)) {
    Write-Host "No GC local server session was found."
    exit 0
}

$ServerIds = Get-Content -LiteralPath $PidFile -Raw | ConvertFrom-Json
foreach ($ProcessId in @($ServerIds.Site, $ServerIds.Games)) {
    if ($ProcessId) {
        $Process = Get-Process -Id ([int]$ProcessId) -ErrorAction SilentlyContinue
        if ($Process -and $Process.ProcessName -eq "node") {
            Stop-Process -Id ([int]$ProcessId) -Force
        }
    }
}
Remove-Item -LiteralPath $PidFile -Force
Write-Host "GC local servers stopped."
