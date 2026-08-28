from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class ReceiptItemRead(BaseModel):
    name: str
    amount: Decimal | None = None
    quantity: str | None = None


class ReceiptFieldConfidence(BaseModel):
    merchant: float = Field(ge=0, le=1)
    amount: float = Field(ge=0, le=1)
    date: float = Field(ge=0, le=1)
    items: float = Field(ge=0, le=1)


class ReceiptExtractionRead(BaseModel):
    merchant: str
    merchant_key: str
    amount: Decimal
    transaction_date: date
    currency: str = "INR"
    items: list[ReceiptItemRead] = Field(default_factory=list)
    overall_confidence: float = Field(ge=0, le=1)
    field_confidence: ReceiptFieldConfidence
    raw_text: str | None = None
    parser_notes: list[str] = Field(default_factory=list)
    suggested_category_id: int | None = None
    suggested_category_name: str | None = None


class ReceiptConfirmRequest(BaseModel):
    merchant: str
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    transaction_date: date
    category_id: int
    notes: str | None = Field(default=None, max_length=500)
    items: list[ReceiptItemRead] = Field(default_factory=list)
    overall_confidence: float = Field(ge=0, le=1)
    field_confidence: ReceiptFieldConfidence
    raw_text: str | None = None
    remember_category_override: bool = True
    currency: str = "INR"
