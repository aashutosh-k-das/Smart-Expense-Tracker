from __future__ import annotations

import base64
import json
import os
import re
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Any

import httpx


RECEIPT_SCHEMA: dict[str, Any] = {
    "type": "json_schema",
    "name": "receipt_extraction",
    "strict": True,
    "schema": {
        "type": "object",
        "additionalProperties": False,
        "properties": {
            "merchant": {"type": "string"},
            "amount": {"type": "number"},
            "transaction_date": {"type": "string", "description": "ISO date YYYY-MM-DD"},
            "currency": {"type": "string"},
            "items": {
                "type": "array",
                "items": {
                    "type": "object",
                    "additionalProperties": False,
                    "properties": {
                        "name": {"type": "string"},
                        "amount": {"type": ["number", "null"]},
                        "quantity": {"type": ["string", "null"]},
                    },
                    "required": ["name", "amount", "quantity"],
                },
            },
            "overall_confidence": {"type": "number"},
            "field_confidence": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "merchant": {"type": "number"},
                    "amount": {"type": "number"},
                    "date": {"type": "number"},
                    "items": {"type": "number"},
                },
                "required": ["merchant", "amount", "date", "items"],
            },
            "raw_text": {"type": ["string", "null"]},
        },
        "required": [
            "merchant",
            "amount",
            "transaction_date",
            "currency",
            "items",
            "overall_confidence",
            "field_confidence",
            "raw_text",
        ],
    },
}


@dataclass(slots=True)
class ReceiptExtractionResult:
    merchant: str
    amount: Decimal
    transaction_date: date
    currency: str
    items: list[dict[str, Any]]
    overall_confidence: float
    field_confidence: dict[str, float]
    raw_text: str | None
    parser_notes: list[str]


class ReceiptVisionError(RuntimeError):
    pass


class OpenAIReceiptVisionService:
    def __init__(self, api_key: str | None = None, model: str | None = None) -> None:
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        self.model = model or os.getenv("OPENAI_MODEL", "gpt-4.1-mini")

    def extract_receipt(self, image_bytes: bytes, content_type: str | None = None) -> ReceiptExtractionResult:
        if not self.api_key:
            return self._fallback_result(
                "OPENAI_API_KEY is not configured. Review the receipt manually or add the key to backend/.env."
            )

        encoded_image = base64.b64encode(image_bytes).decode("utf-8")
        mime_type = content_type or "image/jpeg"
        payload = {
            "model": self.model,
            "input": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "input_text",
                            "text": (
                                "Extract the key fields from this receipt image. "
                                "Return only structured JSON matching the schema. "
                                "Treat the final payable total as the amount."
                            ),
                        },
                        {
                            "type": "input_image",
                            "image_url": f"data:{mime_type};base64,{encoded_image}",
                            "detail": "high",
                        },
                    ],
                }
            ],
            "text": {"format": RECEIPT_SCHEMA},
        }

        response = httpx.post(
            "https://api.openai.com/v1/responses",
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=60,
        )
        if response.status_code >= 400:
            error_text = response.text
            try:
                error_payload = response.json()
            except ValueError:
                error_payload = {}

            error_info = error_payload.get("error", {}) if isinstance(error_payload, dict) else {}
            error_code = str(error_info.get("code") or "").strip().lower()
            error_type = str(error_info.get("type") or "").strip().lower()

            if error_code == "insufficient_quota" or error_type == "insufficient_quota":
                return self._fallback_result(
                    "OpenAI quota was exceeded, so receipt OCR fell back to manual review."
                )

            raise ReceiptVisionError(f"OpenAI OCR request failed: {error_text}")

        data = response.json()
        content = self._extract_output_text(data)
        if not content:
            raise ReceiptVisionError("OpenAI OCR response missing structured content")

        try:
            payload = json.loads(content)
        except json.JSONDecodeError as exc:
            raise ReceiptVisionError("OpenAI OCR returned invalid JSON") from exc

        return self._from_payload(payload)

    @staticmethod
    def _extract_output_text(response_json: dict[str, Any]) -> str | None:
        direct_output_text = response_json.get("output_text")
        if isinstance(direct_output_text, str) and direct_output_text.strip():
            return direct_output_text

        for item in response_json.get("output", []):
            if item.get("type") != "message":
                continue
            for content_item in item.get("content", []):
                if content_item.get("type") == "output_text":
                    text = content_item.get("text")
                    if isinstance(text, str) and text.strip():
                        return text
                if content_item.get("type") == "text":
                    text = content_item.get("text")
                    if isinstance(text, str) and text.strip():
                        return text
                if isinstance(content_item, str) and content_item.strip():
                    return content_item
        return None

    @staticmethod
    def _from_payload(payload: dict[str, Any]) -> ReceiptExtractionResult:
        return ReceiptExtractionResult(
            merchant=str(payload["merchant"]).strip(),
            amount=Decimal(str(payload["amount"])),
            transaction_date=date.fromisoformat(payload["transaction_date"]),
            currency=str(payload.get("currency", "INR")),
            items=payload.get("items", []),
            overall_confidence=float(payload["overall_confidence"]),
            field_confidence={
                "merchant": float(payload["field_confidence"]["merchant"]),
                "amount": float(payload["field_confidence"]["amount"]),
                "date": float(payload["field_confidence"]["date"]),
                "items": float(payload["field_confidence"]["items"]),
            },
            raw_text=payload.get("raw_text"),
            parser_notes=[],
        )

    @staticmethod
    def _fallback_result(note: str) -> ReceiptExtractionResult:
        return ReceiptExtractionResult(
            merchant="Unknown merchant",
            amount=Decimal("0.00"),
            transaction_date=date.today(),
            currency="INR",
            items=[],
            overall_confidence=0.05,
            field_confidence={
                "merchant": 0.05,
                "amount": 0.05,
                "date": 0.05,
                "items": 0.05,
            },
            raw_text=None,
            parser_notes=[note],
        )
