# PhishGuard — AI-Based Phishing URL & Email Detection System

React + Vite + Tailwind + Recharts frontend · FastAPI + SQLAlchemy + Pydantic backend · SQLite · scikit-learn (Random Forest, TF-IDF + Logistic Regression).

## Honest status
| Part | Status |
|---|---|
| ML engine, training scripts, risk policy, masking | Built; 7 ML tests + 5 security-helper tests were run and pass |
| FastAPI backend (auth, scans, history, feedback, admin, rate limiting) | Written, compiles; **API tests (tests/test_api.py) have NOT been run yet** |
| React frontend (15 pages) | Written; **never built or run yet** |
Run the steps below on your PC, run the tests, and fix anything they reveal before your demo.

**Models are trained on SYNTHETIC data.** Their metrics (models/*_meta.json, shown in the Admin page) are not real-world performance. See ml/README_DATA.md to use real datasets.

## Setup on Windows (VS Code)
Install Python 3.11+ (tick "Add to PATH") and Node.js LTS. Open the `phishguard` folder in VS Code, then a terminal (Ctrl+`).

### 1. Backend
    py -m venv .venv
    .venv\Scripts\activate
    pip install -r backend\requirements.txt
    copy .env.example .env
Edit `.env`: set a long random SECRET_KEY and your ADMIN_EMAIL / ADMIN_PASSWORD (this account is created automatically as the only admin).

    python -m ml.train_url
    python -m ml.train_email
    python -m uvicorn backend.app.main:app --reload --port 8000
API docs: http://127.0.0.1:8000/docs

### 2. Frontend (second terminal)
    cd frontend
    npm install
    npm run dev
Open http://localhost:5173

### 3. Tests
    python -m pytest -q          (from the phishguard folder, venv active)
    cd frontend && npm test

## Using it
Sign up -> URL Scanner (try `http://paypal-verify-123.xyz/login`) -> result with score, signals, actions -> Dashboard/History. Log in with the admin account to see the Admin dashboard.

## Security design
PBKDF2-SHA256 salted hashing (200k iterations) · JWT with logout revocation · role checks on every admin route · users get 404 for other users' scans · rate limiting (auth 10/min, scans 30/min per IP) · Pydantic validation · URLs are analysed as text only (never fetched, so no SSRF) · query values redacted · only a 80-char link-free email preview stored · generic 500 errors · security headers · account/history deletion.
Known limits: rate limiter and token revocation are in-memory (reset on restart); no external reputation lookup; tokens kept in localStorage (acceptable for a course demo).

## Folder map
backend/ (FastAPI app) · frontend/ (React app: entry src/main.jsx) · ml/ (features, training, prediction) · models/ (saved models) · datasets/ · tests/ · docs/API.md

## Note on duplicate files
The workspace also holds an earlier, unused draft written separately (frontend/src/App.jsx, src/components/, one-file-per-page pages/*.jsx, util*.js; backend/app/config.py, db.py, schemas.py). The app runs from main.jsx and backend/app/main.py and does not use them.

