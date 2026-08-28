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
        json={"name": "Student", "email": "sms@example.com", "password": "StrongPass123!"},
    )
    if response.status_code == 400:
        response = client.post(
            "/auth/login",
            json={"email": "sms@example.com", "password": "StrongPass123!"},
        )
    return response.json()["access_token"]


def test_sms_parse_confirm_and_memory(client):
    token = auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    sms_text = "Rs.150.00 debited from your A/c XXX123 to SWIGGY via UPI on 04-07-26"
    parse_response = client.post("/sms/parse", headers=headers, json={"sms_text": sms_text})
    assert parse_response.status_code == 200
    parsed = parse_response.json()
    assert parsed["merchant"] == "Swiggy"
    assert parsed["amount"] == "150.00"
    assert parsed["sms_format"] in {"upi_debit_standard", "fallback_regex"}
    assert parsed["suggested_category_name"] == "Dining"

    categories = client.get("/categories", headers=headers).json()
    dining_category = next(category for category in categories if category["name"] == "Dining")

    confirm_response = client.post(
        "/sms/confirm",
        headers=headers,
        json={
            "merchant": parsed["merchant"],
            "amount": parsed["amount"],
            "transaction_date": parsed["transaction_date"],
            "category_id": dining_category["id"],
            "notes": "SMS parsed",
            "sms_format": parsed["sms_format"],
            "overall_confidence": parsed["overall_confidence"],
            "parser_notes": parsed["parser_notes"],
            "remember_category_override": True,
            "currency": parsed["currency"],
        },
    )
    assert confirm_response.status_code == 201
    saved = confirm_response.json()
    assert saved["source"] == "sms"
    assert saved["source_metadata"]
    assert "raw_text_retained" in saved["source_metadata"]

    remembered = client.post("/sms/parse", headers=headers, json={"sms_text": sms_text})
    assert remembered.status_code == 200
    assert remembered.json()["suggested_category_name"] == "Dining"


def test_sms_parse_file_upload(client):
    token = auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    sms_text = "Rs.299.00 debited to ZOMATO via UPI on 05-07-26"

    parse_response = client.post(
        "/sms/parse-file",
        headers=headers,
        files={"file": ("sms.txt", sms_text.encode("utf-8"), "text/plain")},
    )
    assert parse_response.status_code == 200
    parsed = parse_response.json()
    assert parsed["merchant"] == "Zomato"
    assert parsed["amount"] == "299.00"
