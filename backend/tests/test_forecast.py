from datetime import date
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient

from app.db.session import SessionLocal
from app.main import app
from app.models.category import Category
from app.models.transaction import Transaction


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def auth_token(client: TestClient, email: str) -> str:
    response = client.post(
        "/auth/signup",
        json={"name": "Student", "email": email, "password": "StrongPass123!"},
    )
    if response.status_code == 400:
        response = client.post(
            "/auth/login",
            json={"email": email, "password": "StrongPass123!"},
        )
    return response.json()["access_token"]


def test_forecast_user_regression_and_pooled_fallback(client):
    db = SessionLocal()
    try:
        custom_category = db.query(Category).filter(Category.name == "Subscriptions").first()
        if custom_category is None:
            custom_category = Category(name="Subscriptions", slug="subscriptions", is_default=False)
            db.add(custom_category)
            db.commit()
            db.refresh(custom_category)

        # Historical user with two monthly points: 100 -> 200 -> forecast 300.
        user_token = auth_token(client, "forecast-user@example.com")
        user_headers = {"Authorization": f"Bearer {user_token}"}
        user = client.get("/auth/me", headers=user_headers).json()
        user_id = user["id"]

        db.add_all(
            [
                Transaction(
                    user_id=user_id,
                    category_id=custom_category.id,
                    amount=100,
                    merchant="Recurring Service",
                    transaction_date=date(2026, 6, 1),
                    source="manual",
                ),
                Transaction(
                    user_id=user_id,
                    category_id=custom_category.id,
                    amount=200,
                    merchant="Recurring Service",
                    transaction_date=date(2026, 7, 1),
                    source="manual",
                ),
            ]
        )
        db.commit()

        forecast_response = client.get("/forecast/next-month", headers=user_headers)
        assert forecast_response.status_code == 200
        forecast = forecast_response.json()
        custom_forecast = next(item for item in forecast["category_forecasts"] if item["category_name"] == "Subscriptions")
        assert custom_forecast["model_source"] == "user_linear_regression"
        assert Decimal(custom_forecast["predicted_amount"]) == Decimal("300")
        assert Decimal(forecast["total_predicted_spend"]) > Decimal("0")

        # Cold-start user should fall back to pooled average, which is 150 from the two global points above.
        cold_token = auth_token(client, "cold-user@example.com")
        cold_headers = {"Authorization": f"Bearer {cold_token}"}
        cold_forecast_response = client.get("/forecast/next-month", headers=cold_headers)
        assert cold_forecast_response.status_code == 200
        cold_forecast = cold_forecast_response.json()
        cold_custom_forecast = next(item for item in cold_forecast["category_forecasts"] if item["category_name"] == "Subscriptions")
        assert cold_custom_forecast["model_source"] == "pooled_category_average"
        assert Decimal(cold_custom_forecast["predicted_amount"]) == Decimal("150")
    finally:
        db.close()
