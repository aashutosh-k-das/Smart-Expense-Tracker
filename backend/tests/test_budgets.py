from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.db.session import SessionLocal
from app.main import app
from app.models.transaction import Transaction


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def auth_token(client: TestClient) -> str:
    response = client.post(
        "/auth/signup",
        json={"name": "Student", "email": "budget@example.com", "password": "StrongPass123!"},
    )
    if response.status_code == 400:
        response = client.post(
            "/auth/login",
            json={"email": "budget@example.com", "password": "StrongPass123!"},
        )
    return response.json()["access_token"]


def test_budget_alerts_and_encrypted_transaction_notes(client):
    token = auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    categories = client.get("/categories", headers=headers).json()
    dining_category = next(category for category in categories if category["name"] == "Dining")

    budget_response = client.put(
        "/budgets/upsert",
        headers=headers,
        json={"category_id": dining_category["id"], "monthly_limit": "100.00"},
    )
    assert budget_response.status_code == 200

    transaction_response = client.post(
        "/transactions",
        headers=headers,
        json={
            "amount": "90.00",
            "merchant": "Zomato",
            "category_id": dining_category["id"],
            "transaction_date": date.today().isoformat(),
            "notes": "Hidden note",
        },
    )
    assert transaction_response.status_code == 201
    transaction_id = transaction_response.json()["id"]

    alerts_response = client.get("/budgets/alerts", headers=headers)
    assert alerts_response.status_code == 200
    alerts = alerts_response.json()["alerts"]
    assert any(alert["category_name"] == "Dining" for alert in alerts)

    db = SessionLocal()
    try:
        raw_transaction = db.query(Transaction).filter(Transaction.id == transaction_id).first()
        assert raw_transaction is not None
        assert raw_transaction.notes.startswith("enc.v1:")
    finally:
        db.close()

    list_response = client.get("/transactions", headers=headers)
    assert list_response.status_code == 200
    transaction = next(item for item in list_response.json() if item["id"] == transaction_id)
    assert transaction["notes"] == "Hidden note"
