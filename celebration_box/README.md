# Celebration Box

E-commerce app for customized gift hampers (FastAPI + React).

## Prerequisites

- Python 3.11+
- Node.js 18+

## Quick start

**Easiest (Windows):** open two terminals in the project folder:

```powershell
.\start-backend.ps1    # terminal 1 — wait until you see "Uvicorn running"
.\start-frontend.ps1   # terminal 2
```

### 1. Backend (port 8000)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed_db.py
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Check: http://localhost:8000/api/health should return `{"status":"ok"}`  
API docs: http://localhost:8000/docs

### 2. Frontend (port 5173)

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

**Important:** Start the backend before the frontend. If the shop is empty or login fails with network errors, the backend is not running.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Empty shop / "proxy error" in frontend terminal | Start backend: `.\start-backend.ps1` |
| `ModuleNotFoundError: No module named 'app'` | Run uvicorn from the `backend` folder, not project root |
| Login fails with correct password | Re-seed DB: `cd backend` then `.\venv\Scripts\python.exe seed_db.py` |
| Port 8000 in use | Stop the old process or use another port |

Open http://localhost:5173

The Vite dev server proxies `/api` and `/static` to the backend.

## Phase 1 features (after `seed_extras.py`)

```powershell
cd backend
.\venv\Scripts\python.exe seed_extras.py
```

Adds: Diwali festival campaign, `DIWALI25` coupon, product tags for gift quiz, wishlist, reminders, gift finder at `/gift-finder`, festival pages at `/sale/diwali-sale`.

## Demo accounts (after `seed_db.py`)

| Role     | Email                         | Password           |
|----------|-------------------------------|--------------------|
| Admin    | admin@celebrationbox.com      | adminpassword      |
| Customer | customer@celebrationbox.com   | customerpassword   |

## Environment (optional)

Create `backend/.env`:

```
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///./celebration_box.db
```
