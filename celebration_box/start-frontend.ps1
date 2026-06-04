# Start Celebration Box frontend (proxies /api to backend on port 8000)
$FrontendRoot = Join-Path $PSScriptRoot "frontend"
Set-Location $FrontendRoot

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing npm dependencies..."
    npm install
}

Write-Host "Starting frontend at http://localhost:5173"
Write-Host "Ensure backend is running first (.\start-backend.ps1)"
npm run dev
