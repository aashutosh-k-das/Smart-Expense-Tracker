from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class SmsParseRead(BaseModel):
    sms_format: str
    merchant: str
    merchant_key: str
    amount: Decimal
    transaction_date: date
    currency: str = "INR"
    overall_confidence: float = Field(ge=0, le=1)
    suggested_category_id: int | None = None
    suggested_category_name: str | None = None
    parser_notes: list[str] = Field(default_factory=list)


class SmsConfirmRequest(BaseModel):
    merchant: str
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    transaction_date: date
    category_id: int
    notes: str | None = Field(default=None, max_length=500)
    sms_format: str
    overall_confidence: float = Field(ge=0, le=1)
    parser_notes: list[str] = Field(default_factory=list)
    remember_category_override: bool = True
    currency: str = "INR"
