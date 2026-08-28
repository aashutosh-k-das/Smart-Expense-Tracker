from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.api.routes.receipts import get_receipt_vision_service
from app.main import app


class FakeReceiptService:
    def extract_receipt(self, image_bytes: bytes, content_type: str | None = None):
        return type(
            "FakeResult",
            (),
            {
                "merchant": "Swiggy",
                "amount": 245.0,
                "transaction_date": date(2026, 7, 11),
                "currency": "INR",
                "items": [{"name": "Burger", "amount": 150.0, "quantity": "1"}],
                "overall_confidence": 0.92,
                "field_confidence": {"merchant": 0.95, "amount": 0.9, "date": 0.94, "items": 0.88},
                "raw_text": "Swiggy order receipt",
            },
        )()


@pytest.fixture(autouse=True)
def override_receipt_service():
    app.dependency_overrides[get_receipt_vision_service] = lambda: FakeReceiptService()
    yield
    app.dependency_overrides.pop(get_receipt_vision_service, None)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def auth_token(client: TestClient) -> str:
    response = client.post(
        "/auth/signup",
        json={"name": "Student", "email": "receipt@example.com", "password": "StrongPass123!"},
    )
    if response.status_code == 400:
        response = client.post(
            "/auth/login",
            json={"email": "receipt@example.com", "password": "StrongPass123!"},
        )
    return response.json()["access_token"]


def test_receipt_extract_confirm_and_suggestion_memory(client):
    token = auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    extract_response = client.post(
        "/receipts/extract",
        headers=headers,
        files={"file": ("receipt.jpg", b"fake-image-bytes", "image/jpeg")},
    )
    assert extract_response.status_code == 200
    extracted = extract_response.json()
    assert extracted["merchant"] == "Swiggy"
    assert extracted["suggested_category_name"] == "Dining"
    assert extracted["overall_confidence"] == 0.92

    categories = client.get("/categories", headers=headers).json()
    dining_category = next(category for category in categories if category["name"] == "Dining")

    confirm_response = client.post(
        "/receipts/confirm",
        headers=headers,
        json={
            "merchant": extracted["merchant"],
            "amount": extracted["amount"],
            "transaction_date": extracted["transaction_date"],
            "category_id": dining_category["id"],
            "notes": "Saved from receipt",
            "items": extracted["items"],
            "overall_confidence": extracted["overall_confidence"],
            "field_confidence": extracted["field_confidence"],
            "raw_text": extracted["raw_text"],
            "remember_category_override": True,
            "currency": extracted["currency"],
        },
    )
    assert confirm_response.status_code == 201
    saved = confirm_response.json()
    assert saved["source"] == "receipt"
    assert saved["source_metadata"]

    second_extract = client.post(
        "/receipts/extract",
        headers=headers,
        files={"file": ("receipt.jpg", b"fake-image-bytes", "image/jpeg")},
    )
    assert second_extract.status_code == 200
    assert second_extract.json()["suggested_category_name"] == "Dining"
