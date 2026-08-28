.PHONY: install backend frontend dev test help

help:
	@echo ""
	@echo "  Smart Expense Tracker – Dev Commands"
	@echo "  ─────────────────────────────────────"
	@echo "  make install    Install all dependencies (backend + frontend)"
	@echo "  make backend    Start the FastAPI backend on :8000"
	@echo "  make frontend   Start the Vite frontend on :5173"
	@echo "  make test       Run the backend pytest suite"
	@echo ""

install:
	python3 -m venv .venv
	.venv/bin/pip install -r backend/requirements.txt
	cd frontend && npm install

backend:
	.venv/bin/uvicorn app.main:app --reload --app-dir backend --host 0.0.0.0 --port 8000

frontend:
	cd frontend && npm run dev

test:
	.venv/bin/pytest backend/tests -q
