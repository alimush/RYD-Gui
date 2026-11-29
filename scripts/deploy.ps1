# Build RYD-GUI and restart its Windows service (NSSM, port 3002).
# Run from an Administrator PowerShell:  npm run deploy
# If the build fails, the previous build is restored and the service is started again.

$Service = "RYD-GUI"
Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "==> Stopping service $Service"
Stop-Service -Name $Service -ErrorAction Stop

# Keep the current build as a backup so a failed build can be rolled back
if (Test-Path ".next-prev") { Remove-Item -Recurse -Force ".next-prev" }
if (Test-Path ".next") { Rename-Item ".next" ".next-prev" }

Write-Host "==> Building"
npm run build
$ok = ($LASTEXITCODE -eq 0)

if (-not $ok) {
  Write-Host "==> BUILD FAILED - restoring previous build" -ForegroundColor Red
  if (Test-Path ".next") { Remove-Item -Recurse -Force ".next" }
  if (Test-Path ".next-prev") { Rename-Item ".next-prev" ".next" }
}

Write-Host "==> Starting service $Service"
Start-Service -Name $Service
Get-Service -Name $Service

if ($ok) {
  Write-Host "==> Deploy finished" -ForegroundColor Green
} else {
  Write-Host "==> Old version is running. Fix the build error above and run again." -ForegroundColor Yellow
  exit 1
}
