# Smart Expense Tracker AI

A full-stack portfolio project for automatic expense capture, categorization, forecasting, and budget tracking.

## What it does

- Capture expenses from receipt photos using vision extraction
- Parse UPI / bank SMS text into structured transactions
- Auto-categorize merchants and remember user overrides
- Show transaction CRUD, category spend charts, and monthly forecasts
- Warn when budgets hit configured thresholds
- Encrypt sensitive transaction text at rest

## Screenshots

| Login | Dashboard |
|-------|-----------|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Transaction History | Forecast |
|--------------------|----------|
| ![History](docs/screenshots/history.png) | ![Forecast](docs/screenshots/forecast.png) |

| Budget Tracking |
|----------------|
| ![Budgets](docs/screenshots/budgets.png) |

## Stack

- Frontend: React + Tailwind CSS + Vite
- Backend: FastAPI
- Database: SQLite for local dev, PostgreSQL via `DATABASE_URL`
- Auth: JWT
- OCR / vision: OpenAI vision-backed extraction
- Forecasting: explainable monthly regression with pooled cold-start fallback

## Project Structure

- `backend/` FastAPI API, models, services, tests
- `frontend/` React app and dashboard

## Quick Start

```bash
git clone https://github.com/aashutosh-k-das/Smart-Expense-Tracker.git
cd Smart-Expense-Tracker

# 1. Copy and configure the backend env file
cp backend/.env.example backend/.env
# Edit backend/.env and set SECRET_KEY, OPENAI_API_KEY, etc.

# 2. Install all dependencies
make install

# 3. Start the backend (terminal 1)
make backend

# 4. Start the frontend (terminal 2)
make frontend

# 5. Run tests
make test
```

> Open **http://localhost:5173** in your browser.

## Setup (Manual)

### Backend

```bash
cp backend/.env.example backend/.env
```

Set at least:

- `SECRET_KEY`
- `DATABASE_URL` if you want PostgreSQL
- `OPENAI_API_KEY` for receipt OCR
- `ENCRYPTION_KEY` optional; if omitted, encryption derives from `SECRET_KEY`
- `OPENAI_MODEL` optional; defaults to `gpt-4.1-mini`

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
.venv/bin/uvicorn app.main:app --reload --app-dir backend
```

### Frontend

```bash
cd frontend && npm install && npm run dev
```

Build for production:

```bash
npm run build
```

## API Highlights

- `POST /auth/signup`
- `POST /auth/login`
- `GET /transactions`
- `POST /transactions`
- `PUT /transactions/{id}`
- `DELETE /transactions/{id}`
- `GET /transactions/summary`
- `POST /receipts/extract`
- `POST /receipts/confirm`
- `POST /sms/parse`
- `POST /sms/parse-file`
- `POST /sms/confirm`
- `GET /forecast/next-month`
- `GET /budgets`
- `PUT /budgets/upsert`
- `GET /budgets/alerts`

## Phase Summary

1. Scaffolding, auth, schema, and app shell
2. Manual transaction CRUD and dashboard summary
3. Receipt OCR ingestion with review and merchant memory
4. SMS / UPI text parsing with rule-based extraction
5. Explainable forecasting with cold-start fallback
6. Budget alerts, encrypted sensitive fields, and UI polish

## Notes

- SMS access on mobile is intentionally simulated with pasted text or text-file upload.
- Receipt extraction requires an OpenAI API key.
- The backend reads env vars from `backend/.env`.
- The app is built to be interview-friendly: simple enough to explain, but still non-trivial across OCR, parsing, forecasting, and security.
