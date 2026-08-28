import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def get_auth_token(client: TestClient) -> str:
    response = client.post(
        "/auth/signup",
        json={"name": "Student", "email": "crud@example.com", "password": "StrongPass123!"},
    )
    if response.status_code == 400:
        response = client.post(
            "/auth/login",
            json={"email": "crud@example.com", "password": "StrongPass123!"},
        )
    return response.json()["access_token"]


def auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_transaction_crud_and_summary(client):
    token = get_auth_token(client)
    headers = auth_headers(token)

    categories = client.get("/categories", headers=headers)
    assert categories.status_code == 200
    category_id = categories.json()[0]["id"]

    create_response = client.post(
        "/transactions",
        headers=headers,
        json={
            "amount": "120.50",
            "merchant": "Swiggy",
            "category_id": category_id,
            "transaction_date": "2026-07-11",
            "notes": "Dinner",
        },
    )
    assert create_response.status_code == 201
    created = create_response.json()
    assert created["merchant"] == "Swiggy"
    assert created["category_id"] == category_id

    list_response = client.get("/transactions", headers=headers)
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    update_response = client.put(
        f"/transactions/{created['id']}",
        headers=headers,
        json={
            "amount": "150.00",
            "merchant": "Swiggy",
            "category_id": category_id,
            "transaction_date": "2026-07-11",
            "notes": "Updated note",
        },
    )
    assert update_response.status_code == 200
    assert update_response.json()["amount"] == "150.00"
    assert update_response.json()["notes"] == "Updated note"

    summary_response = client.get("/transactions/summary", headers=headers)
    assert summary_response.status_code == 200
    assert summary_response.json()["total_spend"] == "150.00"
    assert summary_response.json()["category_spend"][0]["transaction_count"] == 1

    delete_response = client.delete(f"/transactions/{created['id']}", headers=headers)
    assert delete_response.status_code == 204

    empty_list_response = client.get("/transactions", headers=headers)
    assert empty_list_response.status_code == 200
    assert empty_list_response.json() == []
