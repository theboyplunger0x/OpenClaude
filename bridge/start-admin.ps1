$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir
Write-Host "Starting OpenClaude bridge as admin..."
Write-Host "Working directory: $scriptDir"
node index.js
