import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def auth_token(client: TestClient) -> str:
    response = client.post(
        "/auth/signup",
        json={"name": "Student", "email": "categories@example.com", "password": "StrongPass123!"},
    )
    if response.status_code == 400:
        response = client.post(
            "/auth/login",
            json={"email": "categories@example.com", "password": "StrongPass123!"},
        )
    return response.json()["access_token"]


def test_create_category_and_use_it_in_transaction(client):
    token = auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    category_name = "Side Projects"

    create_response = client.post(
        "/categories",
        headers=headers,
        json={"name": category_name},
    )
    assert create_response.status_code == 201
    created = create_response.json()
    assert created["name"] == category_name
    assert created["slug"] == "side-projects"
    assert created["is_default"] is False

    duplicate_response = client.post(
        "/categories",
        headers=headers,
        json={"name": category_name},
    )
    assert duplicate_response.status_code == 201
    assert duplicate_response.json()["id"] == created["id"]

    transaction_response = client.post(
        "/transactions",
        headers=headers,
        json={
            "amount": "499.00",
            "merchant": "Netflix",
            "category_id": created["id"],
            "transaction_date": "2026-07-12",
            "notes": "Monthly plan",
        },
    )
    assert transaction_response.status_code == 201
    assert transaction_response.json()["category_name"] == category_name
