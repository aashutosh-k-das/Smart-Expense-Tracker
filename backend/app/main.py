from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, budgets, catalog, forecast, receipts, sms, transactions
from app.core.config import settings
from app.db.init_db import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Smart Expense Tracker API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(catalog.router, tags=["catalog"])
app.include_router(budgets.router, prefix="/budgets", tags=["budgets"])
app.include_router(forecast.router, prefix="/forecast", tags=["forecast"])
app.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
app.include_router(receipts.router, prefix="/receipts", tags=["receipts"])
app.include_router(sms.router, prefix="/sms", tags=["sms"])


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
