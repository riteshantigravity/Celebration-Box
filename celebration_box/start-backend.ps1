# Start Celebration Box API (must use backend folder for imports)
$BackendRoot = Join-Path $PSScriptRoot "backend"
Set-Location $BackendRoot

$python = Join-Path $BackendRoot "venv\Scripts\python.exe"
$uvicorn = Join-Path $BackendRoot "venv\Scripts\uvicorn.exe"

if (-not (Test-Path $uvicorn)) {
    Write-Host "Creating virtual environment and installing dependencies..."
    python -m venv venv
    & $python -m pip install -r requirements.txt
}

if (-not (Test-Path (Join-Path $BackendRoot "celebration_box.db"))) {
    Write-Host "Database not found. Running seed_db.py..."
    & $python seed_db.py
}

Write-Host "Starting backend at http://localhost:8000"
Write-Host "API docs: http://localhost:8000/docs"
& $uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
